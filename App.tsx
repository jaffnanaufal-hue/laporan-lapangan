import React, { useEffect, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import {
  ambilSemuaLaporan,
  hapusLaporan,
  Kondisi,
  LaporanLapangan,
  tambahLaporan,
  updateLaporan,
} from './database';

const WARNA: Record<Kondisi, string> = {
  Aman: '#2e7d32',
  'Perlu Perbaikan': '#b45309',
  Bahaya: '#d32f2f',
};
const OPSI_KONDISI = Object.keys(WARNA) as Kondisi[];

function LaporanScreen() {
  const [daftar, setDaftar] = useState<LaporanLapangan[]>([]);
  const [lokasi, setLokasi] = useState('');
  const [kondisi, setKondisi] = useState<Kondisi>('Aman');
  const [deskripsi, setDeskripsi] = useState('');
  const [editId, setEditId] = useState<number | null>(null);
  const [menyimpan, setMenyimpan] = useState(false);

  const muatData = async () => setDaftar(await ambilSemuaLaporan());

  useEffect(() => {
    muatData().catch(() => Alert.alert('Error', 'Gagal memuat data. Tutup lalu buka lagi aplikasi.'));
  }, []);

  const resetForm = () => {
    setLokasi('');
    setKondisi('Aman');
    setDeskripsi('');
    setEditId(null);
  };

  const handleSimpan = async () => {
    if (!lokasi.trim()) {
      Alert.alert('Validasi', 'Nama lokasi wajib diisi.');
      return;
    }
    setMenyimpan(true); // cegah data ganda karena tombol ditekan dua kali
    try {
      if (editId !== null) {
        await updateLaporan(editId, lokasi.trim(), kondisi, deskripsi.trim());
      } else {
        await tambahLaporan(lokasi.trim(), kondisi, deskripsi.trim());
      }
      Alert.alert('Sukses', editId !== null ? 'Laporan diperbarui.' : 'Laporan disimpan.');
      resetForm();
      await muatData();
    } catch {
      Alert.alert('Error', 'Laporan gagal disimpan atau dimuat. Coba lagi.');
    } finally {
      setMenyimpan(false);
    }
  };

  const handleEdit = (item: LaporanLapangan) => {
    setEditId(item.id);
    setLokasi(item.lokasi);
    setKondisi(item.kondisi);
    setDeskripsi(item.deskripsi ?? '');
  };

  const handleHapus = (id: number) => {
    Alert.alert('Konfirmasi', 'Hapus laporan kondisi ini?', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: async () => {
          try {
            await hapusLaporan(id);
            if (id === editId) resetForm();
            await muatData();
          } catch {
            Alert.alert('Error', 'Laporan gagal dihapus. Coba lagi.');
          }
        },
      },
    ]);
  };

  // Form dijadikan header daftar supaya seluruh layar bisa digulir
  const form = (
    <View>
      <Text style={styles.header}>Laporan Kondisi Lapangan</Text>
      <View style={styles.formCard}>
        <Text style={styles.label}>Lokasi / Titik Pantau</Text>
        <TextInput
          style={styles.input}
          placeholder="Contoh: Gudang Sektor B / Tiang Listrik #12"
          placeholderTextColor="#888"
          value={lokasi}
          onChangeText={setLokasi}
        />
        <Text style={styles.label}>Status Kondisi</Text>
        <View style={styles.row}>
          {OPSI_KONDISI.map((item) => (
            <TouchableOpacity
              key={item}
              style={[
                styles.statusButton,
                kondisi === item && { backgroundColor: WARNA[item], borderColor: WARNA[item] },
              ]}
              onPress={() => setKondisi(item)}
            >
              <Text style={[styles.statusText, kondisi === item && styles.putih]}>{item}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <Text style={styles.label}>Catatan / Deskripsi</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Detail temuan di lapangan..."
          placeholderTextColor="#888"
          value={deskripsi}
          onChangeText={setDeskripsi}
          multiline
        />
        <View style={styles.row}>
          <TouchableOpacity style={styles.btnSimpan} onPress={handleSimpan} disabled={menyimpan}>
            <Text style={styles.btnText}>{editId !== null ? 'Update Laporan' : 'Simpan Laporan'}</Text>
          </TouchableOpacity>
          {editId !== null && (
            <TouchableOpacity style={styles.btnBatal} onPress={resetForm}>
              <Text style={styles.btnText}>Batal</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={daftar}
        keyExtractor={(item) => String(item.id)}
        ListHeaderComponent={form}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        ListEmptyComponent={<Text style={styles.empty}>Belum ada data laporan lapangan.</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.row}>
              <Text style={styles.cardTitle}>{item.lokasi}</Text>
              <Text style={[styles.badge, { backgroundColor: WARNA[item.kondisi] }]}>{item.kondisi}</Text>
            </View>
            <Text style={styles.cardDate}>{item.tanggal}</Text>
            {item.deskripsi ? <Text style={styles.cardDesc}>{item.deskripsi}</Text> : null}
            <View style={styles.cardActions}>
              <TouchableOpacity onPress={() => handleEdit(item)} hitSlop={12}>
                <Text style={styles.linkEdit}>Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handleHapus(item.id)} hitSlop={12}>
                <Text style={styles.linkHapus}>Hapus</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <LaporanScreen />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f6f8' },
  list: { padding: 16, paddingBottom: 32 },
  header: { fontSize: 22, fontWeight: 'bold', marginBottom: 12, color: '#1a1a1a' },
  formCard: { backgroundColor: '#fff', padding: 14, borderRadius: 10, marginBottom: 16, elevation: 2 },
  label: { fontSize: 13, fontWeight: '600', color: '#444', marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
    color: '#222',
    backgroundColor: '#fafafa',
  },
  textArea: { height: 70, textAlignVertical: 'top' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  statusButton: {
    flex: 1,
    paddingVertical: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    alignItems: 'center',
  },
  statusText: { fontSize: 12, fontWeight: '600', color: '#333' },
  putih: { color: '#fff' },
  btnSimpan: { flex: 1, backgroundColor: '#0369a1', padding: 12, borderRadius: 8, alignItems: 'center' },
  btnBatal: { backgroundColor: '#64748b', padding: 12, borderRadius: 8 },
  btnText: { color: '#fff', fontWeight: 'bold' },
  empty: { textAlign: 'center', color: '#666', marginTop: 20 },
  card: { backgroundColor: '#fff', padding: 14, borderRadius: 10, marginBottom: 10, elevation: 1 },
  cardTitle: { flex: 1, fontSize: 16, fontWeight: 'bold', color: '#222' },
  badge: {
    color: '#fff',
    fontSize: 11,
    fontWeight: 'bold',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    overflow: 'hidden',
  },
  cardDate: { fontSize: 11, color: '#777', marginTop: 2, marginBottom: 6 },
  cardDesc: { fontSize: 14, color: '#444', marginBottom: 10 },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 24,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 8,
  },
  linkEdit: { color: '#0369a1', fontWeight: '600' },
  linkHapus: { color: '#d32f2f', fontWeight: '600' },
});
