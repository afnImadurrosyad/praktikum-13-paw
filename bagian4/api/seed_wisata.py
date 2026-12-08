"""Bagian 4: isi tabel kategori dan item dengan 10 destinasi wisata Lampung
(data yang sama dengan koleksi.json web UTS).

Jalankan dari folder bagian4:  python -m api.seed_wisata
"""

from sqlalchemy import func, select

from api.database import Session, engine
from api.models import Item, Kategori

DATA = [
    ("Pulau Pahawang", "Pulau & Snorkeling", "Pesawaran", 10000, "06:00 - 18:00"),
    ("Taman Nasional Way Kambas", "Taman Nasional", "Lampung Timur", 25000, "08:00 - 16:00"),
    ("Gunung Anak Krakatau", "Gunung", "Lampung Selatan", 150000, "06:00 - 17:00"),
    ("Teluk Kiluan", "Wisata Bahari", "Tanggamus", 20000, "05:00 - 18:00"),
    ("Pantai Mutun", "Pantai", "Pesawaran", 10000, "07:00 - 18:00"),
    ("Menara Siger", "Landmark & Budaya", "Lampung Selatan", 10000, "08:00 - 17:00"),
    ("Danau Ranau", "Danau", "Lampung Barat", 5000, "00:00 - 23:59"),
    ("Pantai Tanjung Setia", "Pantai & Selancar", "Pesisir Barat", 5000, "06:00 - 18:00"),
    ("Air Terjun Way Lalaan", "Air Terjun", "Tanggamus", 5000, "08:00 - 17:00"),
    ("Taman Nasional Bukit Barisan Selatan", "Hutan & Konservasi", "Pesisir Barat", 7500, "08:00 - 16:00"),
]


def main():
    with Session(engine) as db:
        for judul, kategori_nama, kabupaten, harga, jam in DATA:
            kategori = db.scalar(select(Kategori).where(Kategori.nama == kategori_nama))
            if kategori is None:
                kategori = Kategori(nama=kategori_nama)
                db.add(kategori)
                db.flush()
            sudah = db.scalar(select(Item).where(Item.judul == judul))
            if sudah is None:
                db.add(Item(
                    judul=judul, kabupaten=kabupaten, harga_tiket=harga,
                    jam_buka=jam, kategori_id=kategori.id,
                ))
        db.commit()
        n_kategori = db.scalar(select(func.count()).select_from(Kategori))
        n_item = db.scalar(select(func.count()).select_from(Item))
        print(f"Kategori: {n_kategori}, Item: {n_item}")


if __name__ == "__main__":
    main()
