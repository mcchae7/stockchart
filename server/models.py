from typing import Optional, List
from datetime import datetime
from sqlmodel import Field, SQLModel, Relationship
from sqlalchemy import BigInteger, Column

class TickerBase(SQLModel):
    symbol: str = Field(index=True, unique=True)
    name: Optional[str] = None
    sector: Optional[str] = None

class Ticker(TickerBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    
    price_histories: List["PriceHistory"] = Relationship(back_populates="ticker")

class PriceHistoryBase(SQLModel):
    date: datetime = Field(index=True)
    open: float
    high: float
    low: float
    close: float
    volume: int = Field(sa_column=Column(BigInteger))
    trading_value: float = Field(default=0.0)

class PriceHistory(PriceHistoryBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    ticker_id: Optional[int] = Field(default=None, foreign_key="ticker.id")
    
    ticker: Optional[Ticker] = Relationship(back_populates="price_histories")
