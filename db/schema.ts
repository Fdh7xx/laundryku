import { pgTable, text, timestamp, uuid, decimal, pgEnum, boolean } from "drizzle-orm/pg-core";

// Enum Status Pengerjaan Laundry
export const orderStatusEnum = pgEnum("order_status", [
  "DITERIMA",
  "DICUCI",
  "SELESAI",
  "TRANSAKSI_DIAKHIRI",
]);

// 0. Table Outlets (Branches)
export const outlets = pgTable("outlets", {
  id: uuid("id").defaultRandom().primaryKey(),
  outletName: text("outlet_name").notNull().default("Laundry Ku Outlet 1"),
  address: text("address").notNull().default("Jl. Raya Utama No. 45, Jakarta"),
  phoneNumber: text("phone_number").notNull().default("0812-3456-7890"),
  bankName: text("bank_name").notNull().default("BCA"),
  bankAccountNumber: text("bank_account_number").notNull().default("1234567890"),
  bankAccountName: text("bank_account_name").notNull().default("Laundry Ku Store"),
  qrisPayload: text("qris_payload").notNull().default("00020101021226680016ID.CO.QRIS.WWW01189360091100000000000215ID102003847291053033605802ID5910LAUNDRY KU6007JAKARTA61051234562070703A016304"),
  qrisImageUrl: text("qris_image_url"),
  receiptFooterMessage: text("receipt_footer_message").notNull().default("Terima kasih atas kepercayaan Anda! Simpan Struk Ini Untuk Pengambilan"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// 1. Table User (Better Auth Default User Schema)
export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  outletId: uuid("outlet_id").references(() => outlets.id, { onDelete: "cascade" }), // Relasi ke Outlet
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Alias for owners table as specified in PRD/Requirements
export const owners = user;

// 2. Table Session (Better Auth)
export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id").references(() => user.id, { onDelete: "cascade" }).notNull(),
});

// 3. Table Account (Better Auth)
export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id").references(() => user.id, { onDelete: "cascade" }).notNull(),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at"),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// 4. Table Verification (Better Auth)
export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// 5. Table Customers
export const customers = pgTable("customers", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  phoneNumber: text("phone_number").notNull(),
  outletId: uuid("outlet_id").references(() => outlets.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// 6. Table Orders
export const orders = pgTable("orders", {
  id: uuid("id").defaultRandom().primaryKey(),
  orderNumber: text("order_number").notNull().unique(), // Format: LND-YYYYMMDD-001
  customerId: uuid("customer_id").references(() => customers.id, { onDelete: "cascade" }).notNull(),
  outletId: uuid("outlet_id").references(() => outlets.id, { onDelete: "cascade" }),
  laundryDetails: text("laundry_details").notNull(),
  totalPrice: decimal("total_price", { precision: 12, scale: 2 }).notNull(),
  status: orderStatusEnum("status").default("DITERIMA").notNull(),
  qrToken: text("qr_token").notNull().unique(),
  endedAt: timestamp("ended_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// 7. Table Financial Reports
export const financialReports = pgTable("financial_reports", {
  id: uuid("id").defaultRandom().primaryKey(),
  orderId: uuid("order_id").references(() => orders.id, { onDelete: "cascade" }).notNull(),
  outletId: uuid("outlet_id").references(() => outlets.id, { onDelete: "cascade" }),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  transactionDate: timestamp("transaction_date").defaultNow().notNull(),
});

// 8. Table Laundry Services (Kategori & Harga Cucian)
export const laundryServices = pgTable("laundry_services", {
  id: uuid("id").defaultRandom().primaryKey(),
  outletId: uuid("outlet_id").references(() => outlets.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  unit: text("unit").notNull().default("kg"),
  pricePerUnit: decimal("price_per_unit", { precision: 12, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

