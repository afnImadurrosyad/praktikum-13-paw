from sqlalchemy import ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .database import Base

# Bagian 4 (soal 4.1): tabel kategori dan item sesuai tema web UTS
# (Koleksi wisata Lampung). Satu kategori punya banyak item.
class Kategori(Base):
    __tablename__ = "kategori"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    nama: Mapped[str] = mapped_column(String(100), unique=True, nullable=False)

    items: Mapped[list["Item"]] = relationship(back_populates="kategori")


class Item(Base):
    __tablename__ = "item"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    judul: Mapped[str] = mapped_column(String(200), nullable=False)
    kabupaten: Mapped[str] = mapped_column(String(100), nullable=False)
    harga_tiket: Mapped[int] = mapped_column(Integer, nullable=False)
    jam_buka: Mapped[str] = mapped_column(String(50), nullable=False)
    kategori_id: Mapped[int] = mapped_column(
        ForeignKey("kategori.id", ondelete="RESTRICT"), nullable=False
    )

    kategori: Mapped["Kategori"] = relationship(back_populates="items")
