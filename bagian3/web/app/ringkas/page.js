"use client";
import { useRef, useState } from "react";

// Alamat API Ringkas (Bagian 2). Bisa diubah lewat NEXT_PUBLIC_API_URL.
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
// Perkiraan waktu tunggu di mode tiruan (sama dengan jeda buatan server).
const PERKIRAAN_DETIK = 3;

export default function Ringkas() {
  const [teks, setTeks] = useState("");
  const [memuat, setMemuat] = useState(false);
  const [sisaDetik, setSisaDetik] = useState(PERKIRAAN_DETIK);
  const [hasil, setHasil] = useState(null);
  const [hasilEdit, setHasilEdit] = useState("");
  const [galat, setGalat] = useState("");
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

  const ringkas = async () => {
    setGalat("");
    setHasil(null);
    setMemuat(true);
    mulaiHitungMundur();
    const kontrol = new AbortController();
    kontrolBatal.current = kontrol;
    try {
      const res = await fetch(`${API_URL}/ringkas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teks }),
        signal: kontrol.signal,
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        const pesan =
          typeof data?.detail === "string"
            ? data.detail
            : Array.isArray(data?.detail)
              ? data.detail.map((d) => d.msg).join("; ")
              : `Server membalas ${res.status}`;
        throw new Error(pesan);
      }
      const data = await res.json();
      setHasil(data);
      setHasilEdit(data.poin.join("\n"));
    } catch (err) {
      // Batal tidak menampilkan pesan galat: tombol Ringkas aktif lagi saja.
      if (err.name === "AbortError") return;
      setGalat(`Gagal meringkas: ${err.message}`);
    } finally {
      berhentiHitungMundur();
      setMemuat(false);
      kontrolBatal.current = null;
    }
  };

  const batalkan = () => {
    kontrolBatal.current?.abort();
  };

  return (
    <main>
      <h1>Ringkas pengumuman</h1>
      <label htmlFor="teks">Teks pengumuman (50 sampai 4500 karakter)</label>
      <textarea
        id="teks"
        rows={6}
        value={teks}
        onChange={(e) => setTeks(e.target.value)}
        placeholder="Tempel teks pengumuman di sini..."
      />
      <p>{teks.length} karakter</p>
      <button type="button" onClick={ringkas} disabled={memuat || teks.length === 0}>
        Ringkas
      </button>
      {memuat && (
        <>
          <p>Memuat... perkiraan selesai dalam {sisaDetik} detik.</p>
          <button type="button" onClick={batalkan}>
            Batalkan
          </button>
        </>
      )}
      {galat && <p role="alert">{galat}</p>}
      {hasil && (
        <section>
          <h2>
            Hasil ringkasan <span>Dibuat AI</span>
          </h2>
          <p>Kategori: {hasil.kategori}</p>
          <label htmlFor="hasil">Hasil (bisa diedit)</label>
          <textarea
            id="hasil"
            rows={5}
            value={hasilEdit}
            onChange={(e) => setHasilEdit(e.target.value)}
          />
        </section>
      )}
    </main>
  );
}
