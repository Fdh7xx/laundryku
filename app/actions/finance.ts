"use server";

import { db } from "@/db";
import { financialReports, orders, customers } from "@/db/schema";
import { financeFilterSchema, FinanceFilterInput } from "@/lib/zod-schemas";
import { gte, lte, and, desc, sql, eq } from "drizzle-orm";

export async function getFinancialSummaryAction(input?: FinanceFilterInput) {
  try {
    const validated = input ? financeFilterSchema.parse(input) : {};

    const now = new Date();
    let monthStart: Date;
    let monthEnd: Date;

    if (validated.startDate && validated.endDate) {
      monthStart = new Date(validated.startDate);
      monthEnd = new Date(validated.endDate);
      monthEnd.setHours(23, 59, 59, 999);
    } else {
      monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    }

    // Start of today (00:00:00)
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    // Start of 7 days ago (00:00:00)
    const startOfWeek = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6);

    // Today's total
    const [todayRes] = await db
      .select({
        total: sql<string>`coalesce(sum(${financialReports.amount}), 0)`,
        count: sql<number>`count(*)`,
      })
      .from(financialReports)
      .where(gte(financialReports.transactionDate, startOfDay));

    // Last 7 days total
    const [weekRes] = await db
      .select({
        total: sql<string>`coalesce(sum(${financialReports.amount}), 0)`,
        count: sql<number>`count(*)`,
      })
      .from(financialReports)
      .where(gte(financialReports.transactionDate, startOfWeek));

    // Filtered Month's total
    const [monthRes] = await db
      .select({
        total: sql<string>`coalesce(sum(${financialReports.amount}), 0)`,
        count: sql<number>`count(*)`,
      })
      .from(financialReports)
      .where(
        and(
          gte(financialReports.transactionDate, monthStart),
          lte(financialReports.transactionDate, monthEnd)
        )
      );

    // Filtered Year's total
    const targetYear = monthStart.getFullYear();
    const yearStart = new Date(targetYear, 0, 1);
    const yearEnd = new Date(targetYear, 11, 31, 23, 59, 59, 999);

    const [yearRes] = await db
      .select({
        total: sql<string>`coalesce(sum(${financialReports.amount}), 0)`,
        count: sql<number>`count(*)`,
      })
      .from(financialReports)
      .where(
        and(
          gte(financialReports.transactionDate, yearStart),
          lte(financialReports.transactionDate, yearEnd)
        )
      );

    return {
      success: true,
      data: {
        today: {
          total: Number(todayRes?.total || 0),
          count: Number(todayRes?.count || 0),
        },
        week: {
          total: Number(weekRes?.total || 0),
          count: Number(weekRes?.count || 0),
        },
        month: {
          total: Number(monthRes?.total || 0),
          count: Number(monthRes?.count || 0),
        },
        year: {
          total: Number(yearRes?.total || 0),
          count: Number(yearRes?.count || 0),
        },
      },
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Gagal mengambil ringkasan laporan keuangan",
    };
  }
}

export async function getFinancialHistoryAction(input?: FinanceFilterInput & { page?: number; limit?: number }) {
  try {
    const page = Math.max(1, input?.page || 1);
    const limit = input?.limit || 15;
    const offset = (page - 1) * limit;

    const validated = input ? financeFilterSchema.parse(input) : {};

    const conditions = [];

    if (validated.startDate) {
      conditions.push(gte(financialReports.transactionDate, new Date(validated.startDate)));
    }

    if (validated.endDate) {
      const end = new Date(validated.endDate);
      end.setHours(23, 59, 59, 999);
      conditions.push(lte(financialReports.transactionDate, end));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [countRes] = await db
      .select({ count: sql<number>`count(*)` })
      .from(financialReports)
      .innerJoin(orders, eq(financialReports.orderId, orders.id))
      .innerJoin(customers, eq(orders.customerId, customers.id))
      .where(whereClause as any);

    const totalCount = Number(countRes?.count || 0);
    const totalPages = Math.max(1, Math.ceil(totalCount / limit));

    let query = db
      .select({
        id: financialReports.id,
        orderId: financialReports.orderId,
        amount: financialReports.amount,
        transactionDate: financialReports.transactionDate,
        orderNumber: orders.orderNumber,
        laundryDetails: orders.laundryDetails,
        customerName: customers.name,
        customerPhone: customers.phoneNumber,
      })
      .from(financialReports)
      .innerJoin(orders, eq(financialReports.orderId, orders.id))
      .innerJoin(customers, eq(orders.customerId, customers.id));

    if (whereClause) {
      query = query.where(whereClause) as any;
    }

    const data = await query.orderBy(desc(financialReports.transactionDate)).limit(limit).offset(offset);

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
      error: error.message || "Gagal mengambil riwayat transaksi keuangan",
      data: [],
      pagination: { page: 1, limit: 15, totalCount: 0, totalPages: 1 },
    };
  }
}
