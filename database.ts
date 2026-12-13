import * as SQLite from 'expo-sqlite';

export type Kondisi = 'Aman' | 'Perlu Perbaikan' | 'Bahaya';

export interface LaporanLapangan {
  id: number;
  lokasi: string;
  kondisi: Kondisi;
  deskripsi: string;
  tanggal: string;
}

// Satu koneksi dipakai bersama; tabel dibuat saat pertama kali dibuka
let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

const bukaDatabase = async () => {
  const db = await SQLite.openDatabaseAsync('laporan_lapangan.db');
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS laporan (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lokasi TEXT NOT NULL,
      kondisi TEXT NOT NULL,
      deskripsi TEXT,
      tanggal TEXT NOT NULL
    );
  `);
  return db;
};

const getDB = () => {
  if (!dbPromise) {
    dbPromise = bukaDatabase().catch((error) => {
      dbPromise = null; // boleh dicoba lagi kalau gagal
      throw error;
    });
  }
  return dbPromise;
};

// CREATE
export const tambahLaporan = async (lokasi: string, kondisi: Kondisi, deskripsi: string) => {
  const db = await getDB();
  const tanggal = new Date().toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
  const result = await db.runAsync(
    'INSERT INTO laporan (lokasi, kondisi, deskripsi, tanggal) VALUES (?, ?, ?, ?)',
    [lokasi, kondisi, deskripsi, tanggal]
  );
  return result.lastInsertRowId;
};

// READ
export const ambilSemuaLaporan = async () => {
  const db = await getDB();
  return db.getAllAsync<LaporanLapangan>('SELECT * FROM laporan ORDER BY id DESC');
};

// UPDATE
export const updateLaporan = async (
  id: number,
  lokasi: string,
  kondisi: Kondisi,
  deskripsi: string
) => {
  const db = await getDB();
  await db.runAsync(
    'UPDATE laporan SET lokasi = ?, kondisi = ?, deskripsi = ? WHERE id = ?',
    [lokasi, kondisi, deskripsi, id]
  );
};

// DELETE
export const hapusLaporan = async (id: number) => {
  const db = await getDB();
  await db.runAsync('DELETE FROM laporan WHERE id = ?', [id]);
};
