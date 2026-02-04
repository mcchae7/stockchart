import yfinance as yf
from sqlmodel import Session, select, col
from datetime import datetime, timedelta
import pandas as pd
import requests
import io
from models import Ticker, PriceHistory

def sync_us_symbols(session: Session) -> int:
    """
    Fetches a list of US stock symbols and populates the Ticker table.
    Returns the number of new tickers added.
    """
    # Sources for US stock symbols (NASDAQ, NYSE, Other)
    urls = [
        "https://raw.githubusercontent.com/datasets/nasdaq-listings/master/data/nasdaq-listed.csv",
        "https://raw.githubusercontent.com/datasets/nyse-other-listings/master/data/nyse-listed.csv",
        "https://raw.githubusercontent.com/datasets/nyse-other-listings/master/data/other-listed.csv"
    ]

    count = 0
    existing_symbols = set(session.exec(select(Ticker.symbol)).all())
    
    for url in urls:
        try:
            print(f"Fetching from {url}...")
            response = requests.get(url)
            response.raise_for_status()
            
            # Use pandas to parse CSV
            df = pd.read_csv(io.StringIO(response.text))
            
            # Normalize column names if needed (datasets usually have 'Symbol' and 'Security Name')
            # Check for variants like 'ACT Symbol' or 'Company Name' if specific sources differ
            # Based on inspection: 'Symbol' and 'Security Name' seem standard in these datasets.
            
            # Loop through rows
            for _, row in df.iterrows():
                # Handle different column names if necessary
                sym = row.get('Symbol') or row.get('ACT Symbol')
                name = row.get('Security Name') or row.get('Company Name')
                
                if not sym or not isinstance(sym, str):
                    continue
                    
                sym = sym.strip().upper()
                name = name.strip() if name and isinstance(name, str) else sym # Fallback name to symbol
                
                if not sym or sym in existing_symbols:
                    continue
                
                # Add new ticker
                ticker = Ticker(symbol=sym, name=name, sector="Unknown")
                session.add(ticker)
                existing_symbols.add(sym) # Add to set to prevent duplicates across files
                count += 1
                
                if count % 100 == 0:
                     session.commit()

        except Exception as e:
            print(f"Error fetching from {url}: {e}")
            continue
            
    session.commit()
    return count

def fetch_and_store_stock_data(symbol: str, session: Session) -> Ticker:
    """
    Smart fetch:
    1. Check if we have data.
    2. If no data, fetch 5y.
    3. If data exists, check latest date.
       - If latest date is today/yesterday, might not need fetch.
       - Else, fetch from latest date + 1 day to today.
    """
    symbol = symbol.upper()
    
    # 1. Get or create Ticker
    statement = select(Ticker).where(Ticker.symbol == symbol)
    ticker = session.exec(statement).first()
    
    if not ticker:
        # Fetch info to get name/sector if possible
        fetched_ticker = yf.Ticker(symbol)
        try:
            info = fetched_ticker.info
            name = info.get("longName", symbol)
            sector = info.get("sector", "Unknown")
        except:
            name = symbol
            sector = "Unknown"
            
        ticker = Ticker(
            symbol=symbol,
            name=name,
            sector=sector
        )
        session.add(ticker)
        session.commit()
        session.refresh(ticker)
    
    # 2. Check existing history
    latest_history = session.exec(
        select(PriceHistory)
        .where(PriceHistory.ticker_id == ticker.id)
        .order_by(col(PriceHistory.date).desc())
        .limit(1)
    ).first()
    
    yticker = yf.Ticker(symbol)
    
    if not latest_history:
        # No data, fetch max history
        print(f"Fetching full history (max) for {symbol}")
        hist = yticker.history(period="max")
    else:
        last_date = latest_history.date
        # Check if we need to update
        if last_date.date() >= datetime.now().date():
            print(f"Data for {symbol} is up to date.")
            return ticker
        
        start_date = last_date + timedelta(days=1)
        print(f"Fetching incremental history for {symbol} from {start_date}")
        hist = yticker.history(start=start_date.strftime('%Y-%m-%d'))
        
        if hist.empty:
            print(f"No new data for {symbol}")
            return ticker

    # 3. Store history
    for index, row in hist.iterrows():
        # index is Timestamp
        # Calculate approximate trading value (Close * Volume) as yfinance doesn't provide it directly
        # Some sources might provide it, but this is a standard approximation for this context
        close_price = float(row['Close'])
        volume = int(row['Volume'])
        trading_val = close_price * volume

        ph = PriceHistory(
            ticker_id=ticker.id,
            date=index.to_pydatetime(),
            open=float(row['Open']),
            high=float(row['High']),
            low=float(row['Low']),
            close=close_price,
            volume=volume,
            trading_value=trading_val
        )
        session.add(ph)
    
    session.commit()
    session.refresh(ticker)
    return ticker

def get_stock_history(symbol: str, session: Session):
    statement = select(Ticker).where(Ticker.symbol == symbol)
    ticker = session.exec(statement).first()
    
    if not ticker:
        return None
        
    histories = session.exec(
        select(PriceHistory)
        .where(PriceHistory.ticker_id == ticker.id)
        .order_by(PriceHistory.date)
    ).all()
    
    return histories

def search_tickers(query: str, session: Session):
    statement = select(Ticker).where(
        col(Ticker.symbol).contains(query.upper()) | 
        col(Ticker.name).contains(query)
    ).limit(50)
    return session.exec(statement).all()
