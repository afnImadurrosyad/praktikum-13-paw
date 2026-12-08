# Praktikum 13 PAW — AI pada Aplikasi Web

Nama: Afnan Imadurrosyad
NIM: 124140125
Kelas: RB
Mata kuliah: IF25-22014 Pengembangan Aplikasi Web, Pertemuan 13

## Deskripsi

Menambahkan fitur ringkas pengumuman: endpoint FastAPI yang memanggil model
bahasa, keluaran JSON yang divalidasi Pydantic, lalu antarmuka Next.js dengan
keadaan memuat, tombol batal, label AI, dan hasil yang bisa diedit.

Mode yang dipakai: `LLM_MODE=tiruan` (mode tiruan dengan contoh tetap dan
jeda buatan). Tidak ada kunci API sungguhan yang dipakai.

## Struktur

- `bagian2/ringkas/` — API Ringkas (FastAPI): model TeksIn dan Ringkasan,
  `POST /ringkas`, fungsi `tanya_llm`.
- `bagian3/web/` — Halaman ringkas (Next.js): memuat, Batal, label AI,
  hasil yang bisa diedit, pesan galat.
- `bagian4/` — Fitur AI di API wisata P12: endpoint ringkas deskripsi item,
  halaman web UTS yang tersambung, dan `124140125_TUGAS4_PEMWEB.pdf`.

## Cara menjalankan

### Bagian 2 (API Ringkas)

```bash
python -m venv .venv && source .venv/bin/activate
pip install -r bagian2/ringkas/requirements.txt
cp bagian2/ringkas/.env.example bagian2/ringkas/.env
uvicorn main:app --port 8000 --app-dir bagian2/ringkas
```

Buka `http://localhost:8000/docs`.

### Bagian 3 (halaman ringkas)

```bash
cd bagian3/web
npm install
npm run dev
```

Buka `http://localhost:3000/ringkas` (API Ringkas harus jalan di port 8000).

### Bagian 4 (API wisata + fitur AI)

Lihat `bagian4/README.md`.

## Bukti uji

Lihat `BUKTI-UJI.md`. Draf jawaban 13 soal ada di `JAWABAN-DRAF.md`.
