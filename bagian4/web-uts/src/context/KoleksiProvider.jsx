import { useEffect, useState } from 'react';
import { KoleksiContext } from './koleksiContext.js';

// Bagian 4 (soal 4.3): data web UTS dibaca dari API Bagian 4
// (FastAPI + PostgreSQL), bukan lagi dari localStorage atau koleksi.json.
// Alamat API bisa diubah lewat VITE_API_URL.
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8001';

// Bentuk data API -> bentuk yang dipakai komponen UTS.
function keItem(api) {
  return {
    id: String(api.id),
    judul: api.judul,
    kategori: api.kategori,
    kabupaten: api.kabupaten,
    hargaTiket: api.harga_tiket,
    jamBuka: api.jam_buka,
  };
}

export function KoleksiProvider({ children }) {
  const [items, setItems] = useState([]);
  const [kategori, setKategori] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function muat() {
      try {
        const [resKat, resItem] = await Promise.all([
          fetch(`${API_URL}/kategori`),
          fetch(`${API_URL}/item`),
        ]);
        if (!resKat.ok || !resItem.ok)
          throw new Error('Gagal memuat data dari API');
        setKategori(await resKat.json());
        setItems((await resItem.json()).map(keItem));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    muat();
  }, []);

  // Tambah item lewat POST /item. Kategori dipilih dari daftar
  // kategori API (berupa nama), lalu dipetakan ke kategori_id.
  const tambah = async (item) => {
    const kat = kategori.find((k) => k.nama === item.kategori);
    if (!kat)
      throw new Error(`Kategori "${item.kategori}" tidak ditemukan di API`);
    const res = await fetch(`${API_URL}/item`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        judul: item.judul,
        kabupaten: item.kabupaten,
        harga_tiket: Number(item.hargaTiket),
        jam_buka: item.jamBuka,
        kategori_id: kat.id,
      }),
    });
    if (!res.ok) {
      const detail = await res.json().catch(() => null);
      throw new Error(
        typeof detail?.detail === 'string'
          ? detail.detail
          : `Gagal menambah (status ${res.status})`,
      );
    }
    const baru = keItem(await res.json());
    setItems((lama) => [...lama, baru]);
    return baru;
  };

  // Hapus item lewat DELETE /item/{id}.
  const hapus = async (id) => {
    const res = await fetch(`${API_URL}/item/${id}`, { method: 'DELETE' });
    if (!res.ok && res.status !== 204)
      throw new Error(`Gagal menghapus (status ${res.status})`);
    setItems((lama) => lama.filter((item) => String(item.id) !== String(id)));
  };

  return (
    <KoleksiContext.Provider
      value={{ items, kategori, loading, error, tambah, hapus }}>
      {children}
    </KoleksiContext.Provider>
  );
}
