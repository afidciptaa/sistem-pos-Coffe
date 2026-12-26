# KopiKita POS — Aplikasi Kasir Desktop Coffee Shop (Electron + React + SQLite)

Aplikasi Point of Sale (POS) desktop *offline-first* untuk operasional kedai kopi dengan alur terintegrasi: **Input Order Kasir → Rekap & Antrean Barista → Pencatatan Keuangan Terpisah → Pemotongan Stok Bahan Baku (BOM) Otomatis** menggunakan database **SQLite**.

---

## Fitur Utama

1. **Pemisahan Akses Login (Kasir vs Admin/Owner)**
   - **Kasir (`raka` / PIN `1234`):** Fokus pada input pesanan, pilih varian (*Regular/Large*, *Ice/Hot*, *Sugar Level*, *Oat Milk*, *Extra Shot*), cetak label stiker *cup*, **Rekap & Antrean**, serta **Stok Bahan**. Tidak dapat mengakses **Laporan Keuangan**, **Kelola Produk**, maupun **Settings**.
   - **Admin / Owner (`afid` / PIN `1234`):** Akses penuh ke **Laporan Keuangan**, **Kelola Produk** (tambah menu baru + upload foto maks 2 MB), **Stok Bahan**, dan **Settings** (tanpa panel input pesanan).
2. **Keuangan Terpisah & Export Excel**
   - Memisahkan catatan **Penjualan (Kas Masuk)** dari **Pembelian Barang & Stok (Kas Keluar)**.
   - Mendukung **Export Excel (`.xls`)** lengkap dengan proteksi *HTML-escaping* dan anti *formula injection*.
3. **Manajemen Stok Bahan Baku Berbasis Resep (BOM)**
   - Setiap transaksi POS otomatis memotong stok bahan baku (`gram`, `ml`, `pcs`) sesuai resep & varian yang dipilih dan mencatatnya ke **Log Mutasi Stok**.
   - Tersedia tombol **Restok Cepat** dan **Restok Manual** (input jumlah & biaya pembelian sendiri).
4. **Database Lokal SQLite & Keamanan**
   - Menggunakan **SQLite (`sql.js`)** yang tersimpan persisten di file `kopikita_pos.db` pada direktori `userData` Electron.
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
│   └── cashier-vector.png
├── src/
│   ├── components/       # Header, Sidebar, LoginScreen, Modals, CategoryIcon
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
| **Owner / Admin** | `afid` | `1234` |
