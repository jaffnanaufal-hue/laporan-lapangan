# Aplikasi Laporan Kondisi Lapangan

Aplikasi mobile untuk mencatat kondisi lapangan. Data disimpan secara lokal di perangkat menggunakan SQLite, sehingga bisa dipakai tanpa internet setelah aplikasi termuat.

**Nama:** Jaffna Naufal  
**NIM/NIS:** (isi di sini)  
**Kelas:** (isi di sini)

## Teknologi

- React Native dengan Expo (SDK 58)
- TypeScript
- expo-sqlite
- react-native-safe-area-context

## Fitur

| Operasi | Keterangan |
|---|---|
| Create | Menambah laporan berisi lokasi, status, dan catatan |
| Read | Menampilkan semua laporan, yang terbaru di atas |
| Update | Mengubah lokasi, status, dan catatan |
| Delete | Menghapus laporan setelah konfirmasi |

Status kondisi terdiri dari **Aman**, **Perlu Perbaikan**, dan **Bahaya**. Lokasi wajib diisi.

## Struktur Database

Nama database: `laporan_lapangan.db`, tabel: `laporan`.

| Kolom | Tipe | Keterangan |
|---|---|---|
| id | INTEGER | Primary key, otomatis bertambah |
| lokasi | TEXT | Wajib diisi |
| kondisi | TEXT | Status kondisi |
| deskripsi | TEXT | Catatan temuan |
| tanggal | TEXT | Waktu laporan dibuat |

## File Utama

- `App.tsx` : tampilan form dan daftar laporan
- `database.ts` : koneksi database dan fungsi CRUD

## Cara Menjalankan

```bash
npm install
npx expo start
```

Scan QR code menggunakan Expo Go.

## Screenshot

| Halaman Awal | Tambah Data | Edit Data | Hapus Data |
|---|---|---|---|
| <img src="screenshots/awal.jpg" width="200"> | <img src="screenshots/tambah.jpg" width="200"> | <img src="screenshots/edit.jpg" width="200"> | <img src="screenshots/hapus.jpg" width="200"> |
