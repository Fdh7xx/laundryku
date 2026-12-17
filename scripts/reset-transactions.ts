import postgres from "postgres";
import "dotenv/config";

const connectionString = process.env.DATABASE_URL || "postgresql://postgres:password@localhost:5432/laundry_ku_db?sslmode=disable";
const sql = postgres(connectionString);

async function resetTransactions() {
  console.log("Cleaning up all client and transaction test data...");
  try {
    await sql`TRUNCATE TABLE financial_reports, orders, customers CASCADE;`;
    console.log("SUCCESS: All client, order, and financial report test data have been completely reset!");
  } catch (err) {
    console.error("ERROR resetting transaction data:", err);
  } finally {
    await sql.end();
  }
}

resetTransactions();
