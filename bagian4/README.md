# Bagian 4 — Fitur AI di API Wisata (Tugas 3)

Salinan API wisata Praktikum 12 Bagian 4 (FastAPI + SQLAlchemy + Alembic,
tabel kategori + item, database `wisata_124140125`), ditambah endpoint
ringkas deskripsi item untuk Praktikum 13 Bagian 4.

## Yang ditambah untuk P13

- `api/ai.py` — model `Ringkasan` yang sama seperti Bagian 2, prompt
  sistem, fungsi `tanya_llm`, dan ringkasan tiruan dari data item sendiri.
- `api/main.py` — endpoint `POST /item/{item_id}/ringkas` (404 bila item
  tidak ada; 502 bila layanan AI gagal).
- `web-uts/src/pages/Detail.jsx` — bagian "Ringkasan deskripsi": tombol
  ringkas, keadaan memuat, tombol Batal, hasil berlabel "Dibuat AI",
  hasil yang bisa diedit, pesan galat.

## Menjalankan

1. Salin `api/.env.example` menjadi `api/.env` dan isi `DATABASE_URL`
   (PostgreSQL lokal, database `wisata_124140125`) — jangan commit `.env`.
2. Dari folder ini, jalankan API (port 8001):
   `uvicorn api.main:app --port 8001`
3. Dari folder `web-uts/`, pasang dependensi lalu jalankan Vite di port 3001
   (port ini yang diizinkan CORS API):
   `npm install` lalu `npm run dev -- --port 3001`
4. Buka `http://localhost:3001/koleksi`, lalu buka detail salah satu item
   dan klik "Ringkas deskripsi".

Mode AI: `LLM_MODE=tiruan` (bawaan, contoh + jeda buatan) atau
`sungguhan` (memanggil `LLM_BASE_URL` dengan `LLM_API_KEY` dari `.env`).
