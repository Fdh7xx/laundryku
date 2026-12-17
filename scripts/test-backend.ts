import "dotenv/config";
import postgres from "postgres";
import fs from "fs";
import path from "path";
import { createOrderAction, updateOrderStatusAction, getOrderByQrTokenAction, getOrdersListAction } from "../app/actions/orders";
import { getFinancialSummaryAction, getFinancialHistoryAction } from "../app/actions/finance";
import { db } from "../db";
import { user } from "../db/schema";

async function runTests() {
  console.log("🚀 Starting Backend Integration Test & DB Migration Check...");

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not defined in .env");
  }

  console.log("📡 Connecting to PostgreSQL database...");
  const sql = postgres(connectionString, { max: 1 });

  // 1. Run Migration SQL directly to ensure all tables exist
  console.log("📦 Applying Database Migration SQL (0000_brainy_black_bird.sql)...");
  const migrationPath = path.join(process.cwd(), "db", "migrations", "0000_brainy_black_bird.sql");
  const migrationSql = fs.readFileSync(migrationPath, "utf8");

  // Split SQL queries by semicolon or execute full block
  try {
    await sql.unsafe(migrationSql);
    console.log("✅ Database schema migrated successfully!");
  } catch (err: any) {
    console.log("ℹ️ Migration Notice:", err.message);
  }

  console.log("\n🧪 Running End-to-End Backend Action Tests...\n");

  // 2. Test Create Akun Owner (Better Auth User)
  console.log("1️⃣ Testing Owner User creation...");
  const testOwnerId = "test-owner-" + Date.now();
  await db.insert(user).values({
    id: testOwnerId,
    name: "Owner Laundry Ku",
    email: `owner_${Date.now()}@laundryku.com`,
    emailVerified: true,
  }).onConflictDoNothing();
  console.log("✅ Owner creation test passed!");

  // 3. Test Create Order
  console.log("\n2️⃣ Testing Create Order Action (createOrderAction)...");
  const createRes = await createOrderAction({
    customerName: "Budi Santoso",
    customerPhone: "081234567890",
    laundryDetails: "Cuci Komplit 5kg (Kaos & Celana)",
    totalPrice: 35000,
  });

  if (!createRes.success || !createRes.data) {
    throw new Error(`Create Order failed: ${createRes.error}`);
  }

  const createdOrder = createRes.data.order;
  const customer = createRes.data.customer;
  console.log("✅ Order created successfully!");
  console.log(`   - Order Number : ${createdOrder.orderNumber}`);
  console.log(`   - Customer Name: ${customer.name}`);
  console.log(`   - Status Initial: ${createdOrder.status}`);
  console.log(`   - QR Token      : ${createdOrder.qrToken}`);
  console.log(`   - Total Price   : Rp ${createdOrder.totalPrice}`);

  // 4. Test Track Order by QR Token
  console.log("\n3️⃣ Testing Tracking Order via QR Token (getOrderByQrTokenAction)...");
  const trackRes = await getOrderByQrTokenAction(createdOrder.qrToken);
  if (!trackRes.success || !trackRes.data) {
    throw new Error(`Track Order failed: ${trackRes.error}`);
  }
  console.log("✅ Public Tracking query passed!");
  console.log(`   - Tracked Order Number: ${trackRes.data.orderNumber}`);
  console.log(`   - Tracked Customer    : ${trackRes.data.customerName}`);

  // 5. Test Update Order Status Progression
  console.log("\n4️⃣ Testing Update Order Status (updateOrderStatusAction)...");
  
  // DITERIMA -> DICUCI
  console.log("   --> Updating status to DICUCI...");
  const statusDicuci = await updateOrderStatusAction({
    orderId: createdOrder.id,
    status: "DICUCI",
  });
  if (!statusDicuci.success || statusDicuci.data?.status !== "DICUCI") {
    throw new Error("Failed to update status to DICUCI");
  }
  console.log("   ✅ Status updated to DICUCI!");

  // DICUCI -> SELESAI
  console.log("   --> Updating status to SELESAI...");
  const statusSelesai = await updateOrderStatusAction({
    orderId: createdOrder.id,
    status: "SELESAI",
  });
  if (!statusSelesai.success || statusSelesai.data?.status !== "SELESAI") {
    throw new Error("Failed to update status to SELESAI");
  }
  console.log("   ✅ Status updated to SELESAI!");

  // SELESAI -> TRANSAKSI_DIAKHIRI
  console.log("   --> Updating status to TRANSAKSI_DIAKHIRI...");
  const statusDiakhiri = await updateOrderStatusAction({
    orderId: createdOrder.id,
    status: "TRANSAKSI_DIAKHIRI",
  });
  if (!statusDiakhiri.success || statusDiakhiri.data?.status !== "TRANSAKSI_DIAKHIRI") {
    throw new Error("Failed to update status to TRANSAKSI_DIAKHIRI");
  }
  console.log("   ✅ Status updated to TRANSAKSI_DIAKHIRI!");
  console.log(`   - Ended Timestamp: ${statusDiakhiri.data.endedAt}`);

  // 6. Test Orders List Query
  console.log("\n5️⃣ Testing Get Orders List (getOrdersListAction)...");
  const ordersList = await getOrdersListAction({ search: "Budi" });
  if (!ordersList.success || !ordersList.data) {
    throw new Error("Failed to fetch orders list");
  }
  console.log(`✅ Orders List query returned ${ordersList.data.length} records.`);

  // 7. Test Financial Summary
  console.log("\n6️⃣ Testing Financial Summary (getFinancialSummaryAction)...");
  const finSummary = await getFinancialSummaryAction();
  if (!finSummary.success || !finSummary.data) {
    throw new Error("Failed to fetch financial summary");
  }
  console.log("✅ Financial Summary passed!");
  console.log(`   - Total Hari Ini : Rp ${finSummary.data.today.total} (${finSummary.data.today.count} transaksi)`);
  console.log(`   - Total Minggu Ini: Rp ${finSummary.data.week.total} (${finSummary.data.week.count} transaksi)`);
  console.log(`   - Total Bulan Ini : Rp ${finSummary.data.month.total} (${finSummary.data.month.count} transaksi)`);

  // 8. Test Financial History
  console.log("\n7️⃣ Testing Financial History (getFinancialHistoryAction)...");
  const finHistory = await getFinancialHistoryAction();
  if (!finHistory.success || !finHistory.data) {
    throw new Error("Failed to fetch financial history");
  }
  console.log(`✅ Financial History returned ${finHistory.data.length} transactions.`);

  console.log("\n🎉 ALL BACKEND INTEGRATION TESTS PASSED SUCCESSFULLY! 🎉\n");
  await sql.end();
  process.exit(0);
}

runTests().catch((err) => {
  console.error("❌ Test Failed with Error:", err);
  process.exit(1);
});
