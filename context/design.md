# DESIGN.md — System Design Specification

Dokumen ini berisi panduan spesifikasi UI/UX, *design tokens*, aturan komponen, dan panduan visual untuk proyek **Laundry Ku**. Dokumen ini dirancang sebagai acuan pengembang (*developer handoff*) dan *agent AI* dalam membangun antarmuka yang konsisten, *accessible*, dan *scalable*.

---

```yaml
---
name: Laundry Ku Design System
description: Design tokens and visual specifications for Laundry Ku (SaaS UMKM Laundry & Order Tracking)
colors:
  primary: "#0284C7"         # Sky 600 - Main brand color, CTA, active indicator
  primary-hover: "#0369A1"   # Sky 700 - Hover state button primary
  secondary: "#0F766E"       # Teal 700 - Accent color
  background: "#F8FAFC"      # Slate 50 - Canvas background dashboard & client page
  surface: "#FFFFFF"         # White - Card, modal, & panel surfaces
  text-primary: "#0F172A"    # Slate 900 - Main headings & body copy (WCAG AAA)
  text-secondary: "#475569"  # Slate 600 - Muted text & subtitles
  border: "#E2E8F0"          # Slate 200 - Hairline border for cards & inputs
  
  # Semantic Status Colors (Workflow Laundry)
  status-diterima-fg: "#D97706"  # Amber 600 - Text/icon status Diterima
  status-diterima-bg: "#FEF3C7"  # Amber 100 - Background status badge
  status-dicuci-fg: "#0284C7"    # Sky 600 - Text/icon status Dicuci
  status-dicuci-bg: "#E0F2FE"    # Sky 100 - Background status badge
  status-selesai-fg: "#16A34A"   # Green 600 - Text/icon status Selesai
  status-selesai-bg: "#DCFCE7"   # Green 100 - Background status badge
  status-diakhiri-fg: "#475569"  # Slate 600 - Text/icon status Transaksi Diakhiri
  status-diakhiri-bg: "#F1F5F9"  # Slate 100 - Background status badge

typography:
  fontFamilySans: "Geist, Inter, system-ui, sans-serif"
  fontFamilyMono: "Geist Mono, JetBrains Mono, monospace"
  h1:
    fontSize: "2rem"          # 32px
    fontWeight: "700"
    lineHeight: "1.2"
    letterSpacing: "-0.02em"
  h2:
    fontSize: "1.5rem"        # 24px
    fontWeight: "600"
    lineHeight: "1.3"
    letterSpacing: "-0.01em"
  h3:
    fontSize: "1.25rem"       # 20px
    fontWeight: "600"
    lineHeight: "1.4"
  body-md:
    fontSize: "1rem"          # 16px
    fontWeight: "400"
    lineHeight: "1.5"
  body-sm:
    fontSize: "0.875rem"      # 14px
    fontWeight: "400"
    lineHeight: "1.5"
  caption:
    fontSize: "0.75rem"       # 12px
    fontWeight: "500"
    lineHeight: "1.4"

rounded:
  sm: "6px"      # Input fields, select items, small badges
  md: "8px"      # Buttons, dropdown menus, tooltips
  lg: "12px"     # Cards, dialog modals, containers
  xl: "16px"     # Main dashboard widgets, bento elements
  full: "9999px" # Pill status badges, avatars

spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  2xl: "48px"

components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "#FFFFFF"
    rounded: "{rounded.md}"
    padding: "10px 18px"
  card:
    backgroundColor: "{colors.surface}"
    borderColor: "{colors.border}"
    borderWidth: "1px"
    rounded: "{rounded.lg}"
    padding: "{spacing.lg}"
  input:
    backgroundColor: "{colors.surface}"
    borderColor: "{colors.border}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.sm}"
    padding: "10px 12px"
---

```

---

## 1. Overview & Visual Identity

**Laundry Ku** mengusung filosofi *Clean, Modern, & Efficient SaaS*. Antarmuka dirancang serba bersih dan ramah pengguna (*approachable*), baik untuk **Owner UMKM** yang mengoperasikan kasir harian maupun bagi **Client** yang mengakses status pengerjaan cucian via pemindaian QR Code dari *smartphone*.

* **Mood Visual:** Segar, profesional, intuitif, dan *high-trust*.
* **Design Approach:** *Mobile-First* untuk halaman publik Client (`/track/[qr_token]`) dan *Dense Productive Layout* untuk Dashboard Owner (`/dashboard/*`).
* **Visual Signature:** *Hairline border* (1px `#E2E8F0`), *soft subtle shadows*, *bento-inspired card placement*, serta pemanfaatan *tabular figure typography* untuk angka finansial dan nomor order.

---

## 2. Color Palette & Semantic System

Sistem warna dibagi menjadi tiga kategori utama: *Brand Colors*, *Neutral Canvas Colors*, dan *Semantic Status Colors*.

### 2.1 Brand & Neutral Colors

* **Primary Sky Blue (`#0284C7`):** Menyimbolkan kebersihan, air, dan profesionalisme. Digunakan untuk tombol aksi utama (CTA), indikator navigasi aktif, dan elemen branding.
* **Background Canvas (`#F8FAFC`):** Memberikan kontras lembut sehingga komponen berbentuk kartu (*card*) dapat terlihat menonjol tanpa bayangan yang berat.
* **Text Primary (`#0F172A`):** Warna *near-black* yang memberikan tingkat legibilitas optimal (kontras > 15:1 memenuhi standar WCAG AAA).

### 2.2 Semantic Colors (Status Pengerjaan Cucian)

Status pengerjaan cucian memiliki *color-coding* visual yang konsisten di seluruh antarmuka (Dashboard & Halaman QR Client):

| Status Order | Badge Background | Badge Text/Icon | Makna Visual |
| --- | --- | --- | --- |
| `DITERIMA` | `#FEF3C7` (Amber 100) | `#D97706` (Amber 600) | Pesanan masuk & menunggu antrean cuci. |
| `DICUCI` | `#E0F2FE` (Sky 100) | `#0284C7` (Sky 600) | Pakaian sedang dalam proses cuci/pengeringan. |
| `SELESAI` | `#DCFCE7` (Green 100) | `#16A34A` (Green 600) | Pakaian telah rapi & siap diambil. |
| `TRANSAKSI_DIAKHIRI` | `#F1F5F9` (Slate 100) | `#475569` (Slate 600) | Pakaian telah diambil & transaksi selesai sepenuhnya. |

---

## 3. Typography & Font Pairing

Aplikasi mengombinasikan font tipe **Geometric Sans-serif** untuk membaca antarmuka harian dan **Monospace** untuk entitas data teknis.

* **Primary Font (`Geist` / `Inter`):** Digunakan pada seluruh elemen antarmuka, judul (*headings*), label form, dan teks naratif.
* **Monospace Font (`Geist Mono` / `JetBrains Mono`):** Wajib digunakan pada:
* Penulisan **Nomor Order** (Contoh: `LND-20260730-001`).
* Penulisan **Nominal Keuangan** / Harga (Contoh: `Rp 45.000`).
* Tampilan **Nota Struk Thermal** (ukuran 58mm / 80mm).



### Type Scale Matrix

```text
H1 Display   : 32px / Line-height 1.2 / Bold 700 / Tracking -0.02em (Title Dashboard / Hero Track)
H2 Subhead   : 24px / Line-height 1.3 / Semibold 600 / Tracking -0.01em (Section Header / Total Tagihan)
H3 Card Title: 20px / Line-height 1.4 / Semibold 600 (Card Headers / Customer Name)
Body Medium  : 16px / Line-height 1.5 / Regular 400 (Default Form Input / Detail Item)
Body Small   : 14px / Line-height 1.5 / Regular 400 (Table Content / Muted Description)
Caption      : 12px / Line-height 1.4 / Medium 500 (Badges / Timestamps / Labels)

```

---

## 4. Layout & Grid Systems

### 4.1 Owner Dashboard Layout (`/dashboard/*`)

* **Grid Standard:** 12-Column Grid dengan `gap: 16px` (md token) atau `24px` (lg token).
* **Sidebar Navigation:** *Fixed Sidebar* di sisi kiri (lebar 250px) berisi navigasi utama (Overview, Data Order, Laporan Keuangan).
* **Bento Card Structure:** Area ringkasan statistik harian menggunakan layout kartu asimetris 3-kolom.

### 4.2 Client Public Tracking Page (`/track/[qr_token]`)

* **Layout:** *Single Centered Container* dengan `max-width: 480px` (sangat pas di layar HP).
* **Margin & Padding:** `padding: 16px` pada perangkat *mobile* untuk memberikan ruang napas (*whitespace*) yang optimal.
* **Read-Only Focus:** Antarmuka dibuat bersih tanpa tombol interaktif aksi edit, murni menyajikan linimasa (*timeline*) status dan rincian harga.

---

## 5. Elevation, Shapes & Depth

* **Border Radius:**
* `6px` (sm) untuk *input text*, *dropdown items*, dan *checkbox*.
* `8px` (md) untuk *buttons* dan *action toolbars*.
* `12px` (lg) untuk *cards*, *tables container*, dan *modals*.
* `9999px` (full) untuk *pill status badge*.


* **Shadow Strategy:**
* Tanpa bayangan gelap tebal (*avoid heavy shadows*).
* Menggunakan *Subtle Elevation*: `box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05)` dipadukan dengan *hairline border* (`1px solid #E2E8F0`).



---

## 6. Component Specifications & Design Patterns

### 6.1 Order Status Badge

Komponen *badge* wajib berbentuk *pill/capsule* (`rounded-full`) dengan font berukuran `12px` (caption) dan ketebalan `Medium 500`.

```tsx
// Pattern visual badge
<span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[status-bg] text-[status-fg]">
  <span className="h-1.5 w-1.5 rounded-full bg-[status-fg]" />
  {statusName}
</span>

```

### 6.2 Thermal Receipt Print Engine Spec

Layout cetak struk didesain khusus agar presisi saat dicetak menggunakan printer thermal Bluetooth/USB (ukuran kertas **58mm**):

* **Container Width:** Max `58mm` (`~219px`).
* **Font Family:** `font-mono` (Monospace 100%).
* **Font Size:** Title `14px` (Bold), Body/Detail `11px`–`12px`, Footer/Caption `9px`–`10px`.
* **Alignment:** Rata tengah (*center*) untuk Header, Logo, dan QR Code; Rata kiri/kanan (*justify/flex*) untuk rincian item & total harga.
* **Separators:** Garis putus-putus (*dashed border line* `1px #000000`).
* **QR Code Display:** SVG QR Code berukuran `110px x 110px` diletakkan di bagian paling bawah struk.

---

## 7. Accessibility & Responsive Guidelines

1. **Contrast Ratio (WCAG AA & AAA):**
* Semua teks utama wajib memiliki kontras minimal **4.5:1** terhadap latar belakangnya.
* Elemen status badge wajib menggunakan pasangan warna yang dispesifikasikan (misal: Amber 600 di atas Amber 100) untuk menjamin legibilitas pengguna dengan keterbatasan penglihatan warna (*color blindness*).


2. **Touch Targets (Mobile):**
* Semua tombol, ikon yang bisa diklik, dan *link* pada tampilan mobile wajib memiliki area sentuh (*touch target*) minimal **44px x 44px**.


3. **Focus States:**
* Setiap elemen interaktif wajib memiliki *visible focus ring* berbentuk `2px ring-sky-500 ring-offset-2` saat diakses menggunakan keyboard.



---

## 8. Rules to Never Break

* 🚫 **DILARANG** menambahkan tombol aksi mutasi data (seperti tombol hapus, edit, atau akhiri transaksi) pada halaman pelacakan publik Client (`/track/[qr_token]`). Halaman tersebut harus 100% *read-only*.
* 🚫 **DILARANG** menggunakan font berpola Serif atau dekoratif untuk nomor order dan nominal harga. Wajib menggunakan **Monospace font**.
* 🚫 **DILARANG** membuat warna status pengerjaan laundry yang menyimpang dari *semantic color spec* di Bab 2.2 (`DITERIMA` = Amber, `DICUCI` = Sky, `SELESAI` = Green, `TRANSAKSI_DIAKHIRI` = Slate).
* 🚫 **DILARANG** menggunakan bayangan (*drop-shadow*) berwarna gelap tebal atau efek *gradient* mencolok pada Dashboard Owner. Desain harus tetap menggunakan estetika *flat-subtle* dengan *hairline border*.
* 🚫 **DILARANG** menyisipkan gambar dekoratif berat atau *heavy illustrations* di dalam layout struk thermal untuk mencegah kemacetan (*lagging*) saat proses pengiriman perintah cetak (*printing process*).