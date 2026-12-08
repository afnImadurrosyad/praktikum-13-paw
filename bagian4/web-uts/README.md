# Web UTS — tersambung ke API Bagian 4 (+ fitur ringkas P13)

Salinan kode website UTS (repo `afnImadurrosyad/uts-paw`, folder `app/`),
diubah lapisan datanya untuk Praktikum 12 Bagian 4 (soal 4.3): data tidak
lagi dibaca dari `localStorage` atau `public/data/koleksi.json`, melainkan
dari API Bagian 4 (FastAPI + PostgreSQL) lewat `fetch`.

Praktikum 13 Bagian 4 (soal 4.3) menambahkan fitur ringkas deskripsi di
halaman Detail: tombol "Ringkas deskripsi" memanggil
`POST /item/{id}/ringkas` dari API, dengan keadaan memuat, tombol Batal,
hasil berlabel "Dibuat AI", dan hasil yang bisa diedit.

## Yang diubah dari kode UTS asli

- `src/context/KoleksiProvider.jsx` — ditulis ulang: memuat daftar kategori
  (`GET /kategori`) dan item (`GET /item`) dari API; `tambah` mengirim
  `POST /item`, `hapus` mengirim `DELETE /item/{id}`. Bentuk data API
  dipetakan ke bentuk yang dipakai komponen UTS (`harga_tiket` ->
  `hargaTiket`, `jam_buka` -> `jamBuka`, `kategori` berupa nama).
- `src/pages/Tambah.jsx` — pilihan kategori diambil dari daftar kategori
  API (sebelumnya 5 pilihan tetap); simpan menunggu POST selesai sebelum
  pindah halaman; harga tiket divalidasi sebagai angka.
- `src/pages/Detail.jsx` — hapus menunggu DELETE selesai sebelum pindah
  halaman.
- Dihapus: `src/hooks/useLocalStorage.js` dan `public/data/koleksi.json`
  (tidak lagi dipakai).
- Halaman, komponen, gaya, dan rute tidak diubah.

## Menjalankan

1. Dari folder `bagian4/`, jalankan API (port 8001):
   `uvicorn api.main:app --port 8001`
2. Dari folder ini, pasang dependensi lalu jalankan Vite di port 3001
   (port ini yang diizinkan CORS API):
   `npm install` lalu `npm run dev -- --port 3001`
3. Buka `http://localhost:3001/koleksi`.

Alamat API bisa diubah lewat variabel `VITE_API_URL`
(misalnya di berkas `.env`).
