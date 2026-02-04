from sqlmodel import SQLModel
from database import engine
from models import Ticker, PriceHistory

def reset_db():
    SQLModel.metadata.drop_all(engine)
    SQLModel.metadata.create_all(engine)
    print("Database reset (tables dropped and recreated).")

if __name__ == "__main__":
    reset_db()
