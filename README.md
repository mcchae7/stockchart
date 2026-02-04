# StockChart App

This project consists of a FastAPI backend and a React frontend to visualize stock data.

## Prerequisites

- Docker Desktop (for PostgreSQL)
- Node.js & npm
- Python 3.9+

## Setup & Run

### 1. Start Database
Run this in the root directory:
```bash
docker-compose up -d
```
Note: The database is exposed on port **5433**.

### 2. Start Backend
Open a terminal, navigate to `server`:
```bash
cd server
# Create venv if you haven't (I already did this for you, but just in case)
python3 -m venv .venv
source .venv/bin/activate
pip install -r <(sed -n '/dependencies = \[/,/\]/p' pyproject.toml | sed '1d;$d' | tr -d '",')
pip install "uvicorn[standard]" fastapi sqlmodel psycopg2-binary yfinance pandas requests

# Run the server
uvicorn main:app --reload --port 8001
```
The API will be available at `http://localhost:8001`.

### 3. Start Frontend
Open another terminal, navigate to `client`:
```bash
cd client
npm install
npm run dev -- --port 5174
```
The UI will be available at `http://localhost:5174` (or similar port).

## Usage
1. Open the UI.
2. Enter a stock symbol (e.g., `AAPL`, `MSFT`, `GOOG`).
3. Click "Fetch & Chart".
4. The backend will fetch data from Yahoo Finance, save it to Postgres, and return it.
5. The frontend will display the chart using Plotly.js.