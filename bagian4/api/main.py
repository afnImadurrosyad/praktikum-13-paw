from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from .ai import Ringkasan, ringkas_deskripsi_item
from .database import get_db
from .models import Item, Kategori

# Bagian 4 (soal 4.2): API FastAPI untuk koleksi wisata Lampung
# (tema web UTS). Data dibaca dari PostgreSQL lewat SQLAlchemy;
# skema dibuat lewat migrasi Alembic.
app = FastAPI(title="API Wisata Lampung")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3001"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class ItemIn(BaseModel):
    judul: str = Field(min_length=3)
    kabupaten: str = Field(min_length=3)
    harga_tiket: int = Field(ge=0)
    jam_buka: str = Field(min_length=3)
    kategori_id: int

class ItemOut(BaseModel):
    id: int
    judul: str
    kabupaten: str
    harga_tiket: int
    jam_buka: str
    kategori: str

class KategoriOut(BaseModel):
    id: int
    nama: str

def _ke_out(item: Item) -> ItemOut:
    return ItemOut(
        id=item.id,
        judul=item.judul,
        kabupaten=item.kabupaten,
        harga_tiket=item.harga_tiket,
        jam_buka=item.jam_buka,
        kategori=item.kategori.nama,
    )

@app.get("/")
def beranda():
    return {"pesan": "API Wisata Lampung berjalan"}

@app.get("/kategori", response_model=list[KategoriOut])
def daftar_kategori(db: Session = Depends(get_db)):
    return db.scalars(select(Kategori).order_by(Kategori.nama)).all()

@app.get("/item", response_model=list[ItemOut])
def daftar_item(db: Session = Depends(get_db)):
    items = db.scalars(
        select(Item).options(joinedload(Item.kategori)).order_by(Item.id)
    ).all()
    return [_ke_out(i) for i in items]

@app.get("/item/{item_id}", response_model=ItemOut)
def detail_item(item_id: int, db: Session = Depends(get_db)):
    item = db.get(Item, item_id)
    if item is None:
        raise HTTPException(status_code=404, detail="Item tidak ditemukan")
    return _ke_out(item)

@app.post("/item", response_model=ItemOut, status_code=201)
def tambah_item(item: ItemIn, db: Session = Depends(get_db)):
    kategori = db.get(Kategori, item.kategori_id)
    if kategori is None:
        raise HTTPException(status_code=404, detail="Kategori tidak ditemukan")
    baru = Item(**item.model_dump())
    db.add(baru)
    db.commit()
    db.refresh(baru)
    return _ke_out(baru)

@app.put("/item/{item_id}", response_model=ItemOut)
def ubah_item(item_id: int, item: ItemIn, db: Session = Depends(get_db)):
    lama = db.get(Item, item_id)
    if lama is None:
        raise HTTPException(status_code=404, detail="Item tidak ditemukan")
    kategori = db.get(Kategori, item.kategori_id)
    if kategori is None:
        raise HTTPException(status_code=404, detail="Kategori tidak ditemukan")
    lama.judul = item.judul
    lama.kabupaten = item.kabupaten
    lama.harga_tiket = item.harga_tiket
    lama.jam_buka = item.jam_buka
    lama.kategori_id = item.kategori_id
    db.commit()
    db.refresh(lama)
    return _ke_out(lama)

@app.delete("/item/{item_id}", status_code=204)
def hapus_item(item_id: int, db: Session = Depends(get_db)):
    lama = db.get(Item, item_id)
    if lama is None:
        raise HTTPException(status_code=404, detail="Item tidak ditemukan")
    db.delete(lama)
    db.commit()
    return None


# Praktikum 13 Bagian 4 (soal 4.2): ringkasan deskripsi item memakai
# layanan AI (mode tiruan secara bawaan, lihat api/ai.py). Keluaran
# divalidasi dengan model Ringkasan yang sama seperti Bagian 2.
@app.post("/item/{item_id}/ringkas", response_model=Ringkasan)
async def ringkas_item(item_id: int, db: Session = Depends(get_db)):
    item = db.get(Item, item_id)
    if item is None:
        raise HTTPException(status_code=404, detail="Item tidak ditemukan")
    return await ringkas_deskripsi_item(item)
