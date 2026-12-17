
---

# SYSTEM & TECHNICAL REQUIREMENTS DOCUMENT

## Laundry Ku - Web Management & Tracking Laundry UMKM

| Metadata | Detail |
| --- | --- |
| **Nama Proyek** | Laundry Ku |
| **Versi Dokumen** | v1.1 (Technical Spec - Simplified Client Page) |
| **Status** | Approved |
| **Tanggal** | 30 Juli 2026 |
| **Dokumen Acuan** | PRD Laundry Ku v0.4 |

---

## 1. Arsitektur Sistem & Spesifikasi Tech Stack

Sistem dibangun menggunakan pendekatan **Monorepo / Single Next.js Application** dengan arsitektur App Router. Seluruh pengolahan data menggunakan ekosistem TypeScript dari layer database hingga client UI.

| Layer / Fitur | Teknologi | Keterangan & Peran |
| --- | --- | --- |
| **Framework** | **Next.js (App Router)** | Fullstack React Framework, SSR untuk halaman Client QR, Server Actions untuk mutasi data. |
| **Styling & UI** | **Tailwind CSS + Shadcn UI** | Utility-first CSS framework dengan komponen UI headless accessible (Radix UI base). |
| **Database** | **PostgreSQL** | Relational Database untuk menyimpan data transaksi, pelanggan, dan laporan keuangan secara permanen. |
| **ORM** | **Drizzle ORM** | Type-safe SQL ORM yang ultra-lightweight dan performan tinggi. |
| **Authentication** | **Better Auth** | Sistem autentikasi modern berbasis TypeScript khusus untuk pengamanan Dashboard Owner. |
| **Validation** | **Zod** | Schema validation untuk form input dan payload Server Actions/API. |
| **Data Fetching** | **TanStack Query (React Query)** | Client-side state management untuk async data, caching, dan revalidation di Dashboard Owner. |
| **Data Table** | **TanStack Table** | Datatable headless untuk filter, paginasi, dan pencarian data di Dashboard Owner. |
| **Client State** | **Zustand** | Lightweight global state management untuk UI state (misal: modal, printer settings, cart temporary). |
| **QR Code** | **`qrcode` / `qrcode.react**` | Library pembuat QR Code SVG/Canvas untuk struk thermal dan tautan unik. |

---

## 2. Struktur Direktori Proyek (Next.js App Router)

```text
laundry-ku/
├── app/
│   ├── (auth)/
│   │   └── login/
│   │       └── page.tsx              # Halaman Login Owner
│   ├── (dashboard)/
│   │   └── dashboard/
│   │       ├── layout.tsx            # Protected Layout dengan Sidebar Admin
│   │       ├── page.tsx              # Overview Status & Statistik Harian
│   │       ├── orders/
│   │       │   ├── page.tsx          # Tabel Manajemen Order & Status Pengerjaan
│   │       │   └── new/page.tsx      # Form Input Order Baru
│   │       └── finance/
│   │           └── page.tsx          # Laporan Keuangan Terintegrasi
│   ├── track/
│   │   └── [qr_token]/
│   │       └── page.tsx              # Halaman Tracking Client via QR Code (Murni Read-Only)
│   ├── api/
│   │   └── auth/[...all]/route.ts    # Handler Better Auth
│   ├── layout.tsx
│   └── page.tsx                      # Landing/Redirect Page
├── db/
│   ├── schema.ts                     # Definisi Skema Drizzle ORM
│   ├── index.ts                      # Koneksi Postgres + Drizzle instance
│   └── migrations/                   # File Migrasi SQL
├── lib/
│   ├── auth.ts                       # Konfigurasi Better Auth
│   ├── auth-client.ts                # Client helper Better Auth
│   ├── zod-schemas.ts                # Validasi Zod (Order, Customer, Login)
│   └── utils.ts                      # Helper format Rupiah, Date, Thermal Print
├── hooks/
│   └── use-order-store.ts            # State Zustand (jika diperlukan)
├── components/
│   ├── ui/                           # Komponen Shadcn UI
│   └── thermal-receipt.tsx           # Komponen Layout Cetak Struk (58mm/80mm)
├── env.mjs                           # Type-safe Environment Variables
└── package.json

```

---

## 3. Spesifikasi Skema Database (Drizzle ORM)

File `db/schema.ts` mengimplementasikan kebutuhan data berdasarkan PRD:

```typescript
import { pgTable, text, timestamp, uuid, decimal, pgEnum } from "drizzle-orm/pg-core";

// Enum Status Pengerjaan Laundry
export const orderStatusEnum = pgEnum("order_status", [
  "DITERIMA",
  "DICUCI",
  "SELESAI",
  "TRANSAKSI_DIAKHIRI"
]);

// 1. Table Owners (Dikelola via Better Auth)
export const owners = pgTable("owners", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: timestamp("email_verified"),
  image: text("image"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// 2. Table Customers
export const customers = pgTable("customers", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  phoneNumber: text("phone_number").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// 3. Table Orders
export const orders = pgTable("orders", {
  id: uuid("id").defaultRandom().primaryKey(),
  orderNumber: text("order_number").notNull().unique(), // Contoh: LND-20260730-001
  customerId: uuid("customer_id").references(() => customers.id).notNull(),
  laundryDetails: text("laundry_details").notNull(), // Deskripsi Item / Jenis Cucian
  totalPrice: decimal("total_price", { precision: 12, scale: 2 }).notNull(),
  status: orderStatusEnum("status").default("DITERIMA").notNull(),
  qrToken: text("qr_token").notNull().unique(), // Token unik untuk URL QR Code
  endedAt: timestamp("ended_at"), // Timestamp saat Owner menutup transaksi di Dashboard
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// 4. Table Financial Reports (Terintegrasi Otomatis)
export const financialReports = pgTable("financial_reports", {
  id: uuid("id").defaultRandom().primaryKey(),
  orderId: uuid("order_id").references(() => orders.id).notNull(),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  transactionDate: timestamp("transaction_date").defaultNow().notNull(),
});

```

---

## 4. Keamanan & Autentikasi

### 4.1 Autentikasi Dashboard Owner

* **Better Auth** mengamankan seluruh halaman di bawah `/dashboard/*`.
* Middleware server-side akan memverifikasi *session*. Pengguna yang belum terautentikasi akan otomatis diredirect ke halaman `/login`.
* Pembaruan status transaksi dan penutupan transaksi (`TRANSAKSI_DIAKHIRI`) hanya bisa dilakukan oleh Owner melalui Dashboard Admin.

### 4.2 Akses Halaman Pelanggan (`/track/[qr_token]`)

* Halaman ini bersifat **100% publik dan *read-only***.
* Tidak membaca cookie/sesi Better Auth sama sekali.
* Mengambil data pesanan secara *direct query* menggunakan `qr_token` yang diekstrak dari URL.
* Hanya menampilkan detail pesanan, total harga, dan indikator status pengerjaan secara real-time.

---

## 5. Implementasi Cetak Struk Thermal & QR Code

### Format Cetak Thermal (CSS `@media print`)

Komponen React dirancang khusus menggunakan styling Tailwind dan CSS cetak agar dapat langsung dikirim ke printer thermal 58mm atau 80mm.

```tsx
// components/thermal-receipt.tsx
import { QRCodeSVG } from "qrcode.react";

interface ThermalReceiptProps {
  orderNumber: string;
  customerName: string;
  details: string;
  totalPrice: number;
  qrUrl: string;
}

export function ThermalReceipt({ orderNumber, customerName, details, totalPrice, qrUrl }: ThermalReceiptProps) {
  return (
    <div className="hidden print:block w-[58mm] p-2 text-black text-xs font-mono">
      <div className="text-center font-bold text-sm">LAUNDRY KU</div>
      <div className="text-center text-[10px] mb-2">Nota Pemesanan</div>
      <hr className="border-black border-dashed my-1" />
      <div>No: {orderNumber}</div>
      <div>Nama: {customerName}</div>
      <hr className="border-black border-dashed my-1" />
      <div className="whitespace-pre-wrap">{details}</div>
      <hr className="border-black border-dashed my-1" />
      <div className="font-bold text-right">Total: Rp {totalPrice.toLocaleString('id-ID')}</div>
      
      <div className="flex flex-col items-center justify-center mt-3">
        <QRCodeSVG value={qrUrl} size={110} />
        <span className="text-[9px] mt-1 text-center">Scan QR untuk cek status laundry</span>
      </div>
    </div>
  );
}

```

---

## 6. Konfigurasi Environment Variables (`.env.example`)

```bash
# App Configuration
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# Database Connection (PostgreSQL)
DATABASE_URL="postgresql://postgres:password@localhost:5432/laundry_ku_db?sslmode=disable"

# Better Auth Configuration
BETTER_AUTH_SECRET="super-secret-random-key-minimal-32-chars"
BETTER_AUTH_URL="http://localhost:3000"

```