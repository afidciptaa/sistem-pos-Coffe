# KopiKita POS — Aplikasi Kasir Desktop Coffee Shop (Electron + React + SQLite)

Aplikasi Point of Sale (POS) desktop *offline-first* untuk operasional kedai kopi dengan alur terintegrasi: **Input Order Kasir → Rekap & Antrean Barista → Pencatatan Keuangan Terpisah → Pemotongan Stok Bahan Baku (BOM) Otomatis** menggunakan database **SQLite**.

---

## Fitur Utama

1. **Pemisahan Akses Login (Kasir vs Admin/Owner)**
   - **Kasir (`raka` / PIN `1234`):** Fokus pada input pesanan, pilih tipe pesanan (*Dine-in* / *Takeaway*), pilih varian (*Regular/Large*, *Ice/Hot*, *Sugar Level*, *Oat Milk*, *Extra Shot*), cetak label stiker *cup*, **Rekap & Antrean**, serta **Stok Bahan**. Tidak dapat mengakses **Laporan Keuangan**, **Kelola Produk**, maupun **Settings**.
   - **Admin / Owner (`budi` / PIN `1234`):** Akses penuh ke **Laporan Keuangan**, **Kelola Produk** (tambah/edit/hapus menu, atur komposisi resep bahan, + upload foto maks 2 MB dengan kompresi otomatis), **Stok Bahan** (+ tambah bahan baru), dan **Settings**.
2. **Keuangan Terpisah & Export Excel**
   - Memisahkan catatan **Penjualan (Kas Masuk)** dari **Pembelian Barang & Stok (Kas Keluar)**.
   - Mendukung **Export Excel (`.xls`)** lengkap dengan proteksi *HTML-escaping* dan anti *formula injection*.
3. **Manajemen Stok Bahan Baku Berbasis Resep (BOM)**
   - Admin dapat memilih **Komposisi / Resep Bahan** langsung pada tiap menu di **Kelola Produk** maupun menambahkan **`+ Bahan Baru`** (seperti *Lemon*, *Fresh Milk*, dll.) secara instan di form produk atau di halaman **Stok Bahan**.
   - Setiap transaksi POS otomatis memotong stok bahan baku (`gram`, `ml`, `pcs`) sesuai resep & varian yang dipilih dan mencatatnya ke **Log Mutasi Stok**.
   - Tersedia tombol **Restok Cepat** dan **Restok Manual** (input jumlah & biaya pembelian sendiri).
4. **Tampilan Responsif, Mode Terang/Gelap & Banner Real-Time**
   - **Banner Sambutan Dinamis:** Ucapan otomatis sesuai waktu (*Good morning/afternoon/evening/night*) lengkap dengan **jam digital real-time** dan ilustrasi HD (`welcome-light.webp` & `welcome-dark.webp`).
   - **Mode Terang & Gelap:** Palet krem hangat yang nyaman di mata untuk mode terang dan tema gelap kontras tinggi dengan transisi halus, dilengkapi animasi kemunculan halaman/modal dan tombol geser *Dine-in / Takeaway*.
   - **Responsif Desktop:** Menyesuaikan ukuran jendela dari laptop kecil (`960×640`) hingga monitor *fullscreen* (grid menu 2–4 kolom, area menu & tabel mutasi keuangan *scrollable* tanpa scrollbar terlihat).
5. **Database Lokal SQLite, Keamanan & Optimasi**
   - Menggunakan **SQLite (`sql.js`)** dengan indeks tabel yang tersimpan persisten di file `kopikita_pos.db` pada direktori `userData` Electron.
   - PIN pengguna di-*hash* menggunakan `crypto.scryptSync` + *salt* acak per akun.
   - Isolasi proses Electron (`contextIsolation: true`, `nodeIntegration: false`) dan validasi role di `ipcMain`.

---

## Tech Stack

- **Desktop:** Electron (`^34.0.0`)
- **Frontend:** React 18, Vite 6, Tailwind CSS v4, Lucide Icons
- **Database:** SQLite via `sql.js` (`^1.12.0`)

---

## Struktur Proyek

```text
posCoffe/
├── electron/
│   ├── db.cjs            # Skema & operasi database SQLite
│   ├── main.cjs          # Proses utama Electron & otorisasi IPC
│   └── preload.cjs       # Bridge API aman (window.posApi)
├── public/
│   ├── app-icon.png
│   ├── app-icon.svg
│   ├── cashier-vector.png
│   ├── welcome-dark.webp
│   └── welcome-light.webp
├── src/
│   ├── components/       # Header, Sidebar, WelcomeBanner, LoginScreen, Modals, CategoryIcon
│   ├── pages/            # PosPage, RekapPage, KeuanganPage, ProdukPage, StokPage, SettingsPage
│   ├── utils/            # Helper format Rupiah, antrean & Export Excel
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

---

## Cara Menjalankan di Lokal

1. **Install dependensi:**
   ```bash
   npm install
   ```

2. **Jalankan mode development (Vite + Electron live-reload):**
   ```bash
   npm run dev
   ```

3. **Build & jalankan versi produksi:**
   ```bash
   npm start
   ```

---

## Akun Demo Default

| Peran | Username | PIN |
| :--- | :--- | :--- |
| **Kasir / Waiter** | `raka` | `1234` |
| **Owner / Admin** | `budi` | `1234` |
