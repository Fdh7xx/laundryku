import postgres from "postgres";
import "dotenv/config";

const connectionString = process.env.DATABASE_URL || "postgresql://postgres:password@localhost:5432/laundry_ku_db?sslmode=disable";
const sql = postgres(connectionString);

async function main() {
  console.log("Executing migration SQL for multi-outlet support...");
  
  try {
    await sql`
      CREATE TABLE IF NOT EXISTS outlets (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        outlet_name text NOT NULL DEFAULT 'Laundry Ku Outlet 1',
        address text NOT NULL DEFAULT 'Jl. Raya Utama No. 45, Jakarta',
        phone_number text NOT NULL DEFAULT '0812-3456-7890',
        bank_name text NOT NULL DEFAULT 'BCA',
        bank_account_number text NOT NULL DEFAULT '1234567890',
        bank_account_name text NOT NULL DEFAULT 'Laundry Ku Store',
        qris_payload text NOT NULL DEFAULT '00020101021226680016ID.CO.QRIS.WWW01189360091100000000000215ID102003847291053033605802ID5910LAUNDRY KU6007JAKARTA61051234562070703A016304',
        qris_image_url text,
        receipt_footer_message text NOT NULL DEFAULT 'Terima kasih atas kepercayaan Anda! Simpan Struk Ini Untuk Pengambilan',
        updated_at timestamp NOT NULL DEFAULT now()
      );
    `;

    await sql`ALTER TABLE "user" ADD COLUMN IF NOT EXISTS outlet_id uuid REFERENCES outlets(id) ON DELETE CASCADE;`;
    await sql`ALTER TABLE customers ADD COLUMN IF NOT EXISTS outlet_id uuid REFERENCES outlets(id) ON DELETE CASCADE;`;
    await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS outlet_id uuid REFERENCES outlets(id) ON DELETE CASCADE;`;
    await sql`ALTER TABLE financial_reports ADD COLUMN IF NOT EXISTS outlet_id uuid REFERENCES outlets(id) ON DELETE CASCADE;`;
    await sql`ALTER TABLE laundry_services ADD COLUMN IF NOT EXISTS outlet_id uuid REFERENCES outlets(id) ON DELETE CASCADE;`;

    console.log("Migration executed successfully!");
  } catch (err) {
    console.error("Migration error:", err);
  } finally {
    await sql.end();
  }
}

main();
