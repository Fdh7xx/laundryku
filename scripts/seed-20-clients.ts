import postgres from "postgres";
import "dotenv/config";

const connectionString = process.env.DATABASE_URL || "postgresql://postgres:password@localhost:5432/laundry_ku_db?sslmode=disable";
const sql = postgres(connectionString);

const MOCK_CUSTOMERS = [
  { name: "Siti Nurhaliza", phone: "081298765432", details: "Cuci Komplit Reguler (4.5 kg), Setrika Reguler (4.5 kg)", price: 54000, status: "DITERIMA", daysAgo: 0 },
  { name: "Budi Santoso", phone: "081311223344", details: "Cuci Bedcover Large (2 pcs)", price: 70000, status: "DITERIMA", daysAgo: 0 },
  { name: "Rina Wijaya", phone: "081544556677", details: "Cuci Sepatu Sneaker (2 pasang)", price: 60000, status: "DICUCI", daysAgo: 0 },
  { name: "Agus Setiawan", phone: "082199887766", details: "Cuci Komplit Express (10 kg)", price: 100000, status: "DICUCI", daysAgo: 1 },
  { name: "Dewi Lestari", phone: "085712345678", details: "Cuci Komplit Reguler (8 kg)", price: 56000, status: "SELESAI", daysAgo: 1 },
  { name: "Hendra Pratama", phone: "081233445566", details: "Setrika Reguler (6 kg), Cuci Bedcover Large (1 pcs)", price: 65000, status: "SELESAI", daysAgo: 2 },
  { name: "Lani Rahmawati", phone: "081899001122", details: "Cuci Sepatu Sneaker (1 pasang), Cuci Komplit Reguler (5 kg)", price: 65000, status: "TRANSAKSI_DIAKHIRI", daysAgo: 2 },
  { name: "Dedi Kurniawan", phone: "082233114455", details: "Cuci Komplit Express (6 kg)", price: 60000, status: "TRANSAKSI_DIAKHIRI", daysAgo: 3 },
  { name: "Fitriani Anggraini", phone: "081377889900", details: "Cuci Bedcover Large (3 pcs)", price: 105000, status: "SELESAI", daysAgo: 4 },
  { name: "Rahmat Hidayat", phone: "085611223344", details: "Cuci Komplit Reguler (12 kg)", price: 84000, status: "DICUCI", daysAgo: 5 },
  { name: "Maya Putri", phone: "081277665544", details: "Cuci Sepatu Sneaker (3 pasang)", price: 90000, status: "DITERIMA", daysAgo: 6 },
  { name: "Eko Prasetyo", phone: "081988776655", details: "Setrika Reguler (15 kg)", price: 75000, status: "TRANSAKSI_DIAKHIRI", daysAgo: 7 },
  { name: "Anita Sari", phone: "082133445566", details: "Cuci Komplit Express (8 kg)", price: 80000, status: "TRANSAKSI_DIAKHIRI", daysAgo: 10 },
  { name: "Fajar Nugraha", phone: "085799887766", details: "Cuci Bedcover Large (2 pcs), Setrika Reguler (5 kg)", price: 95000, status: "TRANSAKSI_DIAKHIRI", daysAgo: 14 },
  { name: "Sri Wahyuni", phone: "081211223344", details: "Cuci Komplit Reguler (20 kg)", price: 140000, status: "TRANSAKSI_DIAKHIRI", daysAgo: 18 },
  { name: "Bambang Pamungkas", phone: "081355667788", details: "Cuci Sepatu Sneaker (2 pasang), Cuci Komplit Express (5 kg)", price: 110000, status: "TRANSAKSI_DIAKHIRI", daysAgo: 22 },
  { name: "Novi Indah", phone: "081833445566", details: "Cuci Bedcover Large (4 pcs)", price: 140000, status: "TRANSAKSI_DIAKHIRI", daysAgo: 35 },
  { name: "Rizky Ramadhan", phone: "082266778899", details: "Cuci Komplit Reguler (15 kg)", price: 105000, status: "TRANSAKSI_DIAKHIRI", daysAgo: 40 },
  { name: "Titin Supriatin", phone: "085644556677", details: "Cuci Komplit Express (12 kg)", price: 120000, status: "TRANSAKSI_DIAKHIRI", daysAgo: 50 },
  { name: "Yudi Hermawan", phone: "081288990011", details: "Cuci Sepatu Sneaker (4 pasang)", price: 120000, status: "TRANSAKSI_DIAKHIRI", daysAgo: 60 },
];

function generateOrderNumber(date: Date, index: number): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const seq = String(index + 1).padStart(3, '0');
  return `LND-${year}${month}${day}-${seq}`;
}

async function seed() {
  console.log("Seeding 20 clients with various order statuses...");

  try {
    // Get default outlet ID if present
    const outletsList = await sql`SELECT id FROM outlets LIMIT 1;`;
    const outletId = outletsList.length > 0 ? outletsList[0].id : null;

    // Reset current transactions & customers
    await sql`TRUNCATE TABLE financial_reports, orders, customers CASCADE;`;

    const now = new Date();

    for (let i = 0; i < MOCK_CUSTOMERS.length; i++) {
      const mock = MOCK_CUSTOMERS[i];

      // Calculate transaction date
      const txDate = new Date(now.getTime() - mock.daysAgo * 24 * 60 * 60 * 1000);
      txDate.setHours(9 + (i % 10), (i * 7) % 60, 0, 0);

      // 1. Insert Customer
      const [customer] = await sql`
        INSERT INTO customers (name, phone_number, outlet_id, created_at)
        VALUES (${mock.name}, ${mock.phone}, ${outletId}, ${txDate})
        RETURNING id;
      `;

      // 2. Insert Order
      const orderNumber = generateOrderNumber(txDate, i);
      const qrToken = `QR-${Date.now()}-${i}-${Math.random().toString(36).substring(2, 7)}`;

      const [order] = await sql`
        INSERT INTO orders (
          order_number, customer_id, outlet_id, laundry_details, total_price, status, qr_token, created_at, updated_at
        ) VALUES (
          ${orderNumber}, ${customer.id}, ${outletId}, ${mock.details}, ${mock.price}, ${mock.status}, ${qrToken}, ${txDate}, ${txDate}
        )
        RETURNING id;
      `;

      // 3. Insert Financial Report
      await sql`
        INSERT INTO financial_reports (order_id, outlet_id, amount, transaction_date)
        VALUES (${order.id}, ${outletId}, ${mock.price}, ${txDate});
      `;
    }

    console.log("SUCCESSFULLY seeded 20 clients & orders across all statuses (DITERIMA, DICUCI, SELESAI, TRANSAKSI_DIAKHIRI)!");
  } catch (err) {
    console.error("ERROR seeding data:", err);
  } finally {
    await sql.end();
  }
}

seed();
