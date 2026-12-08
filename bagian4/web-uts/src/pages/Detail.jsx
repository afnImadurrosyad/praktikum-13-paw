import { useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import useKoleksi from '../hooks/useKoleksi.js';

// Alamat API wisata (Bagian 4 P12, ditambah endpoint ringkas di P13).
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8001';
// Perkiraan waktu tunggu di mode tiruan (sama dengan jeda buatan server).
const PERKIRAAN_DETIK = 3;

export default function Detail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { items, loading, hapus } = useKoleksi();
  const item = items.find((i) => String(i.id) === id);

  // Praktikum 13 Bagian 4 (soal 4.3): ringkasan deskripsi item memakai AI.
  const [ringkasan, setRingkasan] = useState(null);
  const [ringkasanEdit, setRingkasanEdit] = useState('');
  const [memuat, setMemuat] = useState(false);
  const [sisaDetik, setSisaDetik] = useState(PERKIRAAN_DETIK);
  const [galat, setGalat] = useState('');
  const kontrolBatal = useRef(null);
  const pewaktu = useRef(null);

  const mulaiHitungMundur = () => {
    setSisaDetik(PERKIRAAN_DETIK);
    pewaktu.current = setInterval(() => {
      setSisaDetik((s) => (s > 1 ? s - 1 : 1));
    }, 1000);
  };

  const berhentiHitungMundur = () => {
    if (pewaktu.current) {
      clearInterval(pewaktu.current);
      pewaktu.current = null;
    }
  };

  const ringkasDeskripsi = async () => {
    setGalat('');
    setRingkasan(null);
    setMemuat(true);
    mulaiHitungMundur();
    const kontrol = new AbortController();
    kontrolBatal.current = kontrol;
    try {
      const res = await fetch(`${API_URL}/item/${id}/ringkas`, {
        method: 'POST',
        signal: kontrol.signal,
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(
          typeof data?.detail === 'string'
            ? data.detail
            : `Server membalas ${res.status}`,
        );
      }
      const data = await res.json();
      setRingkasan(data);
      setRingkasanEdit(data.poin.join('\n'));
    } catch (err) {
      // Batal tidak menampilkan pesan galat: tombol aktif lagi saja.
      if (err.name === 'AbortError') return;
      setGalat(`Gagal meringkas: ${err.message}`);
    } finally {
      berhentiHitungMundur();
      setMemuat(false);
      kontrolBatal.current = null;
    }
  };

  if (loading) return <p>Memuat data...</p>;
  if (!item) {
    return (
      <section>
        <h1>Item tidak ditemukan</h1>
        <Link to='/koleksi'>Kembali ke koleksi</Link>
      </section>
    );
  }

  const konfirmasiHapus = async () => {
    if (window.confirm(`Hapus "${item.judul}"?`)) {
      await hapus(item.id);
      navigate('/koleksi');
    }
  };

  return (
    <section>
      <h1>{item.judul}</h1>
      <dl>
        <dt>Kategori</dt>
        <dd>{item.kategori}</dd>
        <dt>Kabupaten/Kota</dt>
        <dd>{item.kabupaten}</dd>
        <dt>Harga Tiket</dt>
        <dd>{item.hargaTiket}</dd>
        <dt>Jam Buka</dt>
        <dd>{item.jamBuka}</dd>
      </dl>
      <div className='aksi'>
        <button type='button' onClick={konfirmasiHapus}>
          Hapus
        </button>
        <Link to='/koleksi'>Kembali</Link>
      </div>
      <section>
        <h2>Ringkasan deskripsi</h2>
        <button type='button' onClick={ringkasDeskripsi} disabled={memuat}>
          Ringkas deskripsi
        </button>
        {memuat && (
          <>
            <p>Memuat... perkiraan selesai dalam {sisaDetik} detik.</p>
            <button
              type='button'
              onClick={() => kontrolBatal.current?.abort()}
            >
              Batalkan
            </button>
          </>
        )}
        {galat && <p role='alert'>{galat}</p>}
        {ringkasan && (
          <>
            <h3>
              Hasil ringkasan <span>Dibuat AI</span>
            </h3>
            <p>Kategori: {ringkasan.kategori}</p>
            <label htmlFor='ringkasan'>Hasil (bisa diedit)</label>
            <textarea
              id='ringkasan'
              rows={5}
              value={ringkasanEdit}
              onChange={(e) => setRingkasanEdit(e.target.value)}
            />
          </>
        )}
      </section>
    </section>
  );
}
