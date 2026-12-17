"use server";

import { db } from "@/db";
import { outlets } from "@/db/schema";
import { updateOutletSettingsSchema, UpdateOutletSettingsInput } from "@/lib/zod-schemas";
import { eq } from "drizzle-orm";

const DEFAULT_OUTLET_DATA = {
  outletName: "Laundry Ku Outlet 1",
  address: "Jl. Raya Utama No. 45, Jakarta",
  phoneNumber: "0812-3456-7890",
  bankName: "BCA",
  bankAccountNumber: "1234567890",
  bankAccountName: "Laundry Ku Store",
  qrisPayload: "00020101021226680016ID.CO.QRIS.WWW01189360091100000000000215ID102003847291053033605802ID5910LAUNDRY KU6007JAKARTA61051234562070703A016304",
  qrisImageUrl: "",
  receiptFooterMessage: "Terima kasih atas kepercayaan Anda! Simpan Struk Ini Untuk Pengambilan",
};

export async function getOutletSettingsAction() {
  try {
    let settingsList = await db.select().from(outlets).limit(1);

    if (settingsList.length === 0) {
      // Create initial default outlet record if none exists
      const [newSettings] = await db
        .insert(outlets)
        .values(DEFAULT_OUTLET_DATA)
        .returning();
      return {
        success: true,
        data: newSettings,
      };
    }

    return {
      success: true,
      data: settingsList[0],
    };
  } catch (error: any) {
    // Return default fallback if DB error occurs
    return {
      success: true,
      data: {
        id: "fallback-id",
        ...DEFAULT_OUTLET_DATA,
        updatedAt: new Date(),
      },
    };
  }
}

// ... (existing code up to updateOutletSettingsAction)
export async function updateOutletSettingsAction(input: UpdateOutletSettingsInput) {
  try {
    const validated = updateOutletSettingsSchema.parse(input);

    const existingList = await db.select().from(outlets).limit(1);

    let updatedSettings;

    if (existingList.length === 0) {
      [updatedSettings] = await db
        .insert(outlets)
        .values({
          ...validated,
          updatedAt: new Date(),
        })
        .returning();
    } else {
      [updatedSettings] = await db
        .update(outlets)
        .set({
          ...validated,
          updatedAt: new Date(),
        })
        .where(eq(outlets.id, existingList[0].id))
        .returning();
    }

    return {
      success: true,
      data: updatedSettings,
    };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Gagal memperbarui informasi outlet",
    };
  }
}

export async function getCurrentOutletId() {
  try {
    const existingList = await db.select({ id: outlets.id }).from(outlets).limit(1);
    if (existingList.length > 0) return existingList[0].id;
    
    const [newOutlet] = await db.insert(outlets).values(DEFAULT_OUTLET_DATA).returning({ id: outlets.id });
    return newOutlet?.id;
  } catch (err) {
    // Return undefined safely if outlets table does not exist physically in DB yet
    return undefined;
  }
}
