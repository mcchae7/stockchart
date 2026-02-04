from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session
from database import get_session
from service import fetch_and_store_stock_data, get_stock_history, sync_us_symbols, search_tickers
from models import Ticker

router = APIRouter(prefix="/stocks", tags=["stocks"])

@router.get("/")
def get_stocks(q: str = "", session: Session = Depends(get_session)):
    """
    Search stocks by symbol or name.
    """
    tickers = search_tickers(q, session)
    return tickers

@router.post("/sync-symbols")
def sync_symbols(session: Session = Depends(get_session)):
    """
    Syncs the list of US stock symbols from external source.
    """
    count = sync_us_symbols(session)
    return {"status": "success", "message": f"Synced {count} new symbols."}

@router.post("/sync/{symbol}")
def sync_stock(symbol: str, session: Session = Depends(get_session)):
    try:
        ticker = fetch_and_store_stock_data(symbol.upper(), session)
        return {"status": "success", "message": f"Data for {ticker.symbol} synced successfully.", "ticker": ticker}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/history/{symbol}")
def get_history(symbol: str, session: Session = Depends(get_session)):
    histories = get_stock_history(symbol.upper(), session)
    if histories is None:
        raise HTTPException(status_code=404, detail="Ticker not found. Please sync first.")
    
    # Transform to simple JSON list for frontend
    data = [
        {
            "date": h.date.isoformat(),
            "open": h.open,
            "high": h.high,
            "low": h.low,
            "close": h.close,
            "volume": h.volume,
            "trading_value": h.trading_value
        }
        for h in histories
    ]
    return data
