"use server";

import { db } from "@/db";
import { orders, customers, financialReports, orderStatusEnum } from "@/db/schema";
import { createOrderSchema, updateOrderStatusSchema, CreateOrderInput, UpdateOrderStatusInput } from "@/lib/zod-schemas";
import { generateQrToken, getTodayOrderPrefix } from "@/lib/utils";
import { eq, like, or, and, desc, sql } from "drizzle-orm";
import { findOrCreateCustomerAction } from "./customers";
import { getCurrentOutletId } from "./outlet";

export async function createOrderAction(input: CreateOrderInput) {
  try {
    const validated = createOrderSchema.parse(input);

    // 1. Find or create customer
    const customerRes = await findOrCreateCustomerAction({
      name: validated.customerName,
      phoneNumber: validated.customerPhone,
    });

    if (!customerRes.success || !customerRes.data) {
      throw new Error("Gagal memproses data pelanggan");
    }

    const customer = customerRes.data;

    // 2. Generate Order Number with pattern LND-YYYYMMDD-001
    const prefix = getTodayOrderPrefix();
    const existingTodayOrders = await db
      .select({ count: sql<number>`count(*)` })
      .from(orders)
      .where(like(orders.orderNumber, `${prefix}-%`));

    const countToday = Number(existingTodayOrders[0]?.count || 0);
    const sequenceStr = String(countToday + 1).padStart(3, "0");
    const orderNumber = `${prefix}-${sequenceStr}`;

    // 3. Generate QR Token
    const qrToken = generateQrToken();

    // 4. Insert Order and Financial Report atomically
    const outletId = await getCurrentOutletId();
    const result = await db.transaction(async (tx) => {
      const [newOrder] = await tx
        .insert(orders)
        .values({
          orderNumber,
          customerId: customer.id,
          outletId,
          laundryDetails: validated.laundryDetails,
          totalPrice: String(validated.totalPrice),
          status: "DITERIMA",
          qrToken,
        })
        .returning();

      // Automatically add entry to financial_reports
      await tx.insert(financialReports).values({
        orderId: newOrder.id,
        outletId,
        amount: String(validated.totalPrice),
        transactionDate: new Date(),
      });

      return newOrder;
    });

    return {
      success: true,
      data: {
        order: result,
        customer,
      },
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Gagal membuat pesanan baru",
    };
  }
}

export async function updateOrderStatusAction(input: UpdateOrderStatusInput) {
  try {
    const validated = updateOrderStatusSchema.parse(input);

    const updateData: Record<string, any> = {
      status: validated.status,
      updatedAt: new Date(),
    };

    if (validated.status === "TRANSAKSI_DIAKHIRI") {
      updateData.endedAt = new Date();
    }

    const [updatedOrder] = await db
      .update(orders)
      .set(updateData)
      .where(eq(orders.id, validated.orderId))
      .returning();

    if (!updatedOrder) {
      throw new Error("Pesanan tidak ditemukan");
    }

    return {
      success: true,
      data: updatedOrder,
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Gagal memperbarui status pesanan",
    };
  }
}

export async function getOrderByQrTokenAction(qrToken: string) {
  try {
    if (!qrToken) {
      return { success: false, error: "Token QR wajib diisi" };
    }

    const result = await db
      .select({
        id: orders.id,
        orderNumber: orders.orderNumber,
        laundryDetails: orders.laundryDetails,
        totalPrice: orders.totalPrice,
        status: orders.status,
        qrToken: orders.qrToken,
        endedAt: orders.endedAt,
        createdAt: orders.createdAt,
        updatedAt: orders.updatedAt,
        customerName: customers.name,
        customerPhone: customers.phoneNumber,
      })
      .from(orders)
      .innerJoin(customers, eq(orders.customerId, customers.id))
      .where(eq(orders.qrToken, qrToken))
      .limit(1);

    if (result.length === 0) {
      return { success: false, error: "Pesanan tidak ditemukan" };
    }

    return {
      success: true,
      data: result[0],
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Gagal mengambil data pesanan",
    };
  }
}

export async function getOrdersListAction(params?: { search?: string; status?: string; page?: number; limit?: number }) {
  try {
    const page = Math.max(1, params?.page || 1);
    const limit = params?.limit || 15;
    const offset = (page - 1) * limit;

    const conditions = [];

    if (params?.search) {
      const searchPattern = `%${params.search}%`;
      conditions.push(
        or(
          like(orders.orderNumber, searchPattern),
          like(customers.name, searchPattern),
          like(customers.phoneNumber, searchPattern)
        )
      );
    }

    if (params?.status && params.status !== "ALL") {
      conditions.push(eq(orders.status, params.status as any));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [countRes] = await db
      .select({ count: sql<number>`count(*)` })
      .from(orders)
      .innerJoin(customers, eq(orders.customerId, customers.id))
      .where(whereClause as any);

    const totalCount = Number(countRes?.count || 0);
    const totalPages = Math.max(1, Math.ceil(totalCount / limit));

    let query = db
      .select({
        id: orders.id,
        orderNumber: orders.orderNumber,
        laundryDetails: orders.laundryDetails,
        totalPrice: orders.totalPrice,
        status: orders.status,
        qrToken: orders.qrToken,
        endedAt: orders.endedAt,
        createdAt: orders.createdAt,
        updatedAt: orders.updatedAt,
        customerName: customers.name,
        customerPhone: customers.phoneNumber,
      })
      .from(orders)
      .innerJoin(customers, eq(orders.customerId, customers.id));

    if (whereClause) {
      query = query.where(whereClause) as any;
    }

    const data = await query.orderBy(desc(orders.createdAt)).limit(limit).offset(offset);

    return {
      success: true,
      data,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages,
      },
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Gagal mengambil daftar pesanan",
      data: [],
      pagination: { page: 1, limit: 15, totalCount: 0, totalPages: 1 },
    };
  }
}
