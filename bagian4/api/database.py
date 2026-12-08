import os
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Session

load_dotenv()
engine = create_engine(os.environ["DATABASE_URL"])

class Base(DeclarativeBase):
    pass

# Bagian 2 (soal 2.1): fungsi get_db() membuka Session(engine),
# yield ke pemakai, lalu menutupnya.
def get_db():
    db = Session(engine)
    try:
        yield db
    finally:
        db.close()
