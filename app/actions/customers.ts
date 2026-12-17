"use server";

import { db } from "@/db";
import { customers } from "@/db/schema";
import { createCustomerSchema, CreateCustomerInput } from "@/lib/zod-schemas";
import { eq, desc } from "drizzle-orm";
import { getCurrentOutletId } from "./outlet";

export async function findOrCreateCustomerAction(input: CreateCustomerInput) {
  const validated = createCustomerSchema.parse(input);

  // Check if customer with phone number already exists
  const existing = await db
    .select()
    .from(customers)
    .where(eq(customers.phoneNumber, validated.phoneNumber))
    .limit(1);

  if (existing.length > 0) {
    return { success: true, data: existing[0] };
  }

  // Create new customer
  const outletId = await getCurrentOutletId();
  const [newCustomer] = await db
    .insert(customers)
    .values({
      name: validated.name,
      phoneNumber: validated.phoneNumber,
      outletId,
    })
    .returning();

  return { success: true, data: newCustomer };
}

export async function getCustomersAction() {
  const result = await db.select().from(customers).orderBy(desc(customers.createdAt)).limit(15);
  return { success: true, data: result };
}
