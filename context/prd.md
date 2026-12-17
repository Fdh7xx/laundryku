# PRODUCT REQUIREMENTS DOCUMENT (PRD)

## Laundry Ku - Web Management & Tracking Laundry UMKM



**STATUS: DRAFT REVISI 2**

|  |  |
| --- | --- |
| **Nama Produk** | Laundry Ku

 |
| **Versi Dokumen** | v0.3

 |
| **Disusun oleh** | Pengembang

 |
| **Untuk** | Klien / Pemilik UMKM Laundry Ku

 |
| **Tanggal** | 30 Juli 2026 |
| **Dokumen Terkait** | Catatan Kebutuhan PRD & Hasil Klarifikasi Pertanyaan Terbuka

 |

---

# 1. Ringkasan Produk (Overview)

Banyak UMKM di bidang usaha laundry masih mengandalkan pencatatan manual berupa nota kertas yang ditulis tangan untuk mendata pesanan pelanggan dan merekap keuangan harian maupun bulanan. Proses manual ini sering kali menimbulkan risiko nota hilang, kesulitan pelanggan dalam memantau status pengerjaan pakaian mereka, serta potensi ketidakakuratan dalam pencatatan laporan keuangan.

Sistem Laundry Ku dibangun sebagai solusi digital terintegrasi yang mencakup dua modul utama: Dashboard Owner dan Halaman Web Client berbasis QR Code. Dashboard Owner berfungsi untuk mengelola data pelanggan, mencatat transaksi laundry dengan format nomor order terstandar (`LND-YYYYMMDD-001`), mencetak struk nota belanja via printer thermal (seperti kasir minimarket) yang memuat QR Code unik, memperbarui status pengerjaan ("Diterima", "Dicuci", "Selesai"), serta merekap laporan keuangan secara otomatis dan permanen. Di sisi lain, Halaman Web Client memungkinkan pelanggan langsung memantau status pengerjaan dan detail tagihan pakaian mereka secara real-time hanya dengan memindai QR Code pada struk tanpa perlu menginput data apapun.

# 2. Tujuan & Sasaran (Goals)

* Memusatkan pencatatan data pelanggan dan transaksi laundry pada sistem web Laundry Ku secara permanen dan terarsip.


* Mempermudah pencetakan nota/struk belanja yang dilengkapi QR Code unik menggunakan printer thermal standar kasir/minimarket.


* Mempermudah pelanggan dalam memantau status pengerjaan laundry secara langsung via pemindaian QR Code tanpa kendala penginputan data manual.


* Mengotomatiskan pencatatan dan rekapitulasi laporan keuangan setiap kali ada transaksi baru yang dimasukkan.


* Menstandarkan alur pengerjaan laundry dengan tiga tahapan status yang jelas: Diterima, Dicuci, dan Selesai.



# 3. Pengguna & Peran (Users & Roles)

* **Owner (Pemilik / Pengelola Laundry Ku) :** Mengakses panel dashboard utama untuk mencatat transaksi pelanggan, mencetak struk nota thermal ber-QR Code, memperbarui status pengerjaan ("Diterima", "Dicuci", "Selesai"), serta memantau laporan keuangan terintegrasi.


* **Client (Pelanggan Laundry) :** Mengakses halaman status khusus melalui pemindaian QR Code unik yang tertera pada struk kasir thermal untuk melihat detail pesanan, status pengerjaan terkini, dan informasi tagihan tanpa login atau input data.



# 4. Ruang Lingkup (Scope)

## 4.1 Termasuk (MVP)

* Panel Dashboard Owner untuk manajemen pelanggan, pencatatan transaksi dengan penomoran otomatis (`LND-YYYYMMDD-001`), dan pembaruan status pengerjaan (Diterima, Dicuci, Selesai).


* Modul pencetakan struk belanja kasir yang dioptimalkan untuk printer thermal (ukuran 58mm/80mm) yang mencantumkan QR Code unik pesanan.


* Laporan Keuangan otomatis di Panel Owner yang langsung terintegrasi dari pesanan masuk dan tersimpan permanen dalam basis data.


* Halaman Web Client yang menampilkan detail pesanan, status pengerjaan terkini, serta rincian tagihan secara otomatis begitu QR Code struk dipindai.



## 4.2 Di Luar Lingkup Awal / Fase Lanjutan

Fitur seperti pembayaran digital online via Web Client, notifikasi pesan otomatis via WhatsApp Gateway, serta pencatatan pengeluaran operasional ditunda ke Fase 2 (rujuk ke Bab 11). Tidak ada fitur pemesanan/order online mandiri oleh Client dalam sistem ini.

# 5. Asumsi & Batasan (Assumptions & Constraints)

* [Asumsi Pengembang] Sistem menyediakan layout khusus siap cetak (*print-ready layout*) yang dapat langsung dikirim ke printer thermal kasir (seperti tipe mini market) via browser web.


* Seluruh riwayat transaksi pelanggan dan laporan keuangan akan disimpan secara permanen di database tanpa penghapusan otomatis (*permanent data storage*).


* Tautan URL pada QR Code telah dilengkapi parameter token/ID unik, sehingga saat dipindai oleh Client, sistem langsung menampilkan data spesifik pesanan tersebut tanpa verifikasi input manual.


* Status pengerjaan dibatasi secara eksplisit pada 3 tahapan default: "Diterima" (otomatis saat order dibuat), "Dicuci", dan "Selesai".


* Format penomoran order disepakati menggunakan pola `LND-YYYYMMDD-001`.


* [Asumsi Pengembang] Aplikasi dirancang menggunakan pendekatan *Mobile-First Responsive Web* untuk kenyamanan pemindaian dan tampilan di smartphone Client.



# 6. Kebutuhan Fungsional (Functional Requirements)

## 6.1 Owner — Manajemen Data & Status Laundry

| **ID** | **Kebutuhan Fungsional** | **Prioritas** |
| --- | --- | --- |
| **OWN-1** | Owner dapat menginput data pelanggan beserta rincian pesanan laundry (jenis, berat/satuan, harga) dengan nomor order otomatis berpola `LND-YYYYMMDD-001`.

 | **Wajib** |
| **OWN-2** | Sistem secara otomatis menetapkan status awal pengerjaan pesanan baru menjadi "Diterima".

 | **Wajib** |
| **OWN-3** | Owner dapat memperbarui status pengerjaan laundry secara berurutan: "Diterima" -> "Dicuci" -> "Selesai".

 | **Wajib** |
| **OWN-4** | Sistem dapat menghasilkan (generate) QR Code unik yang terhubung langsung ke URL rincian pesanan pelanggan.

 | **Wajib** |
| **OWN-5** | Owner dapat mencetak struk/nota belanja fisik yang berisi rincian transaksi dan QR Code menggunakan printer thermal kasir.

 | **Wajib** |
| **OWN-6** | Owner dapat melihat dan mencari riwayat seluruh transaksi pengerjaan laundry yang tersimpan permanen di sistem.

 | **Wajib** |

## 6.2 Owner — Laporan Keuangan

| **ID** | **Kebutuhan Fungsional** | **Prioritas** |
| --- | --- | --- |
| **FIN-1** | Sistem secara otomatis mencatat nilai transaksi ke dalam laporan keuangan begitu pesanan baru dibuat oleh Owner.

 | **Wajib** |
| **FIN-2** | Owner dapat melihat ringkasan total pemasukan harian, mingguan, dan bulanan.

 | **Wajib** |
| **FIN-3** | Owner dapat menyaring (filter) riwayat transaksi keuangan berdasarkan rentang tanggal tertentu.

 | **Penting** |

## 6.3 Client — Pelacakan Status via QR Code

| **ID** | **Kebutuhan Fungsional** | **Prioritas** |
| --- | --- | --- |
| **CLI-1** | Client dapat memindai QR Code pada struk cetak thermal untuk langsung membuka halaman pelacakan status pesanan.

 | **Wajib** |
| **CLI-2** | Sistem langsung menampilkan data pesanan, nama pelanggan, detail laundry, dan status pengerjaan terkini tanpa meminta input nomor HP atau nomor order.

 | **Wajib** |
| **CLI-3** | Sistem menampilkan informasi rincian tagihan/pembayaran pesanan pada halaman Client.

 | **Wajib** |

# 7. Alur Pengguna Utama (Key User Flows)

## 7.1 Alur Pembuatan Order & Cetak Struk Thermal oleh Owner

1. Owner membuka Panel Dashboard dan memasukkan data pelanggan beserta rincian pesanan laundry.


2. Sistem merekam pesanan baru dengan nomor order otomatis `LND-YYYYMMDD-001` dan status default "Diterima".


3. Sistem secara otomatis menambahkan nominal pesanan ke dalam laporan keuangan.


4. Owner menekan tombol cetak struk, dan sistem mengirimkan format struk nota belanja ber-QR Code ke printer thermal kasir.


5. Owner menyerahkan struk thermal fisik kepada pelanggan.


6. Owner memperbarui status pengerjaan secara bertahap dari "Diterima" menjadi "Dicuci", hingga "Selesai".



## 7.2 Alur Cek Status & Tagihan oleh Client via QR Code Struk

1. Client memindai QR Code unik yang tertera pada struk thermal fisik.


2. Perangkat Client membuka browser dan mengarahkan langsung ke URL pesanan spesifik.


3. Sistem secara otomatis mengenali ID pesanan dan menampilkan detail laundry, status pengerjaan terkini ("Diterima" / "Dicuci" / "Selesai"), serta rincian tagihan.



# 8. Model Data (High-Level)

| **Entitas** | **Field Utama** | **Keterangan** |
| --- | --- | --- |
| **owners** | `id`, `username`, `password_hash`, `name`, `created_at` | Data akun akses Owner Laundry Ku.

 |
| **customers** | `id`, `name`, `phone_number`, `created_at` | Data identitas pelanggan.

 |
| **orders** | `id`, `order_number`, `customer_id`, `laundry_details`, `total_price`, `status`, `qr_token`, `[payment_status]`, `created_at` | Data pesanan laundry, status pengerjaan, dan token QR (tersimpan permanen).

 |
| **financial_reports** | `id`, `order_id`, `amount`, `transaction_date`, `[expenses]` | Rekapitulasi pendapatan harian/bulanan terintegrasi.

 |

**Catatan:** field dalam [tanda kurung siku] merupakan bagian dari fitur usulan/Fase Lanjutan (Bab 11).

# 9. Kebutuhan Non-Fungsional (Non-Functional Requirements)

* **Kompatibilitas Cetak Struk :** Tampilan cetak nota dirancang khusus sesuai spesifikasi lebar kertas printer thermal kasir/minimarket (58mm atau 80mm).


* **Responsivitas :** Tampilan Web Client dioptimalkan secara penuh untuk layar *smartphone* agar nyaman dibaca secara instan setelah memindai QR Code.


* **Keamanan & Keandalan URL :** Tautan QR Code menggunakan parameter/token unik yang tidak mudah ditebak untuk menjaga privasi data pelanggan.


* **Penyimpanan Data :** Arsitektur basis data mendukung penyimpanan histori riwayat transaksi secara permanen tanpa terhapus otomatis.


* **Keamanan Hak Akses Owner :** Panel Owner wajib dilindungi dengan sistem autentikasi akun (username & password).



# 10. Integrasi Pihak Ketiga

| **Layanan** | **Fungsi** | **Catatan** |
| --- | --- | --- |
| **QR Code Generator Library** | Menggenerate QR Code dengan URL berisi token unik pesanan untuk dicetak pada struk.

 | Digunakan pada MVP.

 |
| **Thermal Printer Web API / Driver** | Memfasilitasi antarmuka pencetakan web langsung ke printer struk thermal kasir.

 | Digunakan pada MVP.

 |
| **Payment Gateway (Midtrans / Xendit)** | Memproses pembayaran online langsung dari Web Client.

 | Fase Lanjutan.

 |
| **WhatsApp Gateway API** | Mengirimkan notifikasi perubahan status otomatis ke WhatsApp pelanggan.

 | Fase Lanjutan.

 |

# 11. Fitur Usulan / Fase Lanjutan

* **Sistem Pembayaran Digital Online.** Memungkinkan Client melakukan pembayaran tagihan secara langsung dari halaman Web Client menggunakan QRIS, E-Wallet, atau Transfer Bank.


* **Integrasi WhatsApp Gateway.** Pengiriman pesan notifikasi otomatis ke WhatsApp pelanggan saat pesanan dibuat atau ketika status berubah menjadi "Selesai".


* **Laporan Laba Bersih & Pengeluaran.** Pencatatan biaya operasional (detergen, listrik, gaji) untuk perhitungan laba bersih otomatis pada Dashboard Owner.



# 12. Pertanyaan Terbuka / TBD

* Belum ada pertanyaan terbuka tambahan pada tahap ini. Seluruh alur utama, metode pencetakan struk thermal, dan detail operasional telah disepakati.



# 13. Glosarium

* **Laundry Ku :** Nama brand platform web management dan tracking laundry UMKM.


* **Printer Thermal :** Perangkat pencetak struk/nota kasir tanpa tinta yang biasa digunakan pada minimarket atau toko ritel.


* **QR Code Token :** Kode acak unik yang disisipkan ke dalam URL QR Code untuk mengidentifikasi transaksi spesifik tanpa memerlukan proses login.


* **MVP (Minimum Viable Product) :** Versi awal produk dengan fitur esensial yang siap digunakan dalam operasional nyata.
