"use server";

import { db } from "@/db";
import { laundryServices } from "@/db/schema";
import { createLaundryServiceSchema, CreateLaundryServiceInput } from "@/lib/zod-schemas";
import { eq, desc } from "drizzle-orm";
import { getCurrentOutletId } from "./outlet";

const DEFAULT_SERVICES_SEED = [
  { name: "Cuci Komplit Reguler", unit: "kg", pricePerUnit: "7000" },
  { name: "Cuci Komplit Express", unit: "kg", pricePerUnit: "10000" },
  { name: "Setrika Reguler", unit: "kg", pricePerUnit: "5000" },
  { name: "Cuci Bedcover Large", unit: "pcs", pricePerUnit: "35000" },
  { name: "Cuci Sepatu Sneaker", unit: "pasang", pricePerUnit: "30000" },
];

export async function getLaundryServicesAction() {
  try {
    let servicesList = await db
      .select()
      .from(laundryServices)
      .orderBy(desc(laundryServices.createdAt))
      .limit(15);

    if (servicesList.length === 0) {
      // Seed default service categories
      const outletId = await getCurrentOutletId();
      const servicesWithOutlet = DEFAULT_SERVICES_SEED.map(s => ({ ...s, outletId }));
      const inserted = await db
        .insert(laundryServices)
        .values(servicesWithOutlet)
        .returning();

      return {
        success: true,
        data: inserted.map((s) => ({ ...s, pricePerUnit: Number(s.pricePerUnit) })),
      };
    }

    return {
      success: true,
      data: servicesList.map((s) => ({ ...s, pricePerUnit: Number(s.pricePerUnit) })),
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Gagal mengambil daftar kategori harga laundry",
      data: DEFAULT_SERVICES_SEED.map((s, idx) => ({
        id: `default-${idx}`,
        name: s.name,
        unit: s.unit,
        pricePerUnit: Number(s.pricePerUnit),
        createdAt: new Date(),
      })),
    };
  }
}

export async function createLaundryServiceAction(input: CreateLaundryServiceInput) {
  try {
    const validated = createLaundryServiceSchema.parse(input);

    const outletId = await getCurrentOutletId();
    const [newService] = await db
      .insert(laundryServices)
      .values({
        name: validated.name,
        unit: validated.unit,
        pricePerUnit: String(validated.pricePerUnit),
        outletId,
      })
      .returning();

    return {
      success: true,
      data: { ...newService, pricePerUnit: Number(newService.pricePerUnit) },
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Gagal menambahkan kategori harga baru",
    };
  }
}

export async function updateLaundryServicePriceAction(id: string, pricePerUnit: number) {
  try {
    if (!id || pricePerUnit <= 0) {
      return { success: false, error: "Data harga tidak valid" };
    }

    const [updated] = await db
      .update(laundryServices)
      .set({ pricePerUnit: String(pricePerUnit) })
      .where(eq(laundryServices.id, id))
      .returning();

    return {
      success: true,
      data: { ...updated, pricePerUnit: Number(updated.pricePerUnit) },
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Gagal memperbarui harga kategori",
    };
  }
}

export async function deleteLaundryServiceAction(id: string) {
  try {
    if (!id) {
      return { success: false, error: "ID kategori wajib diisi" };
    }

    await db.delete(laundryServices).where(eq(laundryServices.id, id));

    return {
      success: true,
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Gagal menghapus kategori harga",
    };
  }
}

