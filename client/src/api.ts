import axios from 'axios';

const API_BASE_URL = 'http://127.0.0.1:8001'; // Adjust if backend port changes

export interface StockData {
    date: string;
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
  trading_value: number;
}

export interface Ticker {
    id: number;
    symbol: string;
    name: string;
    sector: string;
}

export const syncStock = async (symbol: string) => {
    const response = await axios.post(`${API_BASE_URL}/stocks/sync/${symbol}`);
    return response.data;
};

export const getStockHistory = async (symbol: string): Promise<StockData[]> => {
    const response = await axios.get(`${API_BASE_URL}/stocks/history/${symbol}`);
    return response.data;
};

export const getStocks = async (query: string = ""): Promise<Ticker[]> => {
    const response = await axios.get(`${API_BASE_URL}/stocks/?q=${query}`);
    return response.data;
};

export const syncSymbols = async () => {
    const response = await axios.post(`${API_BASE_URL}/stocks/sync-symbols`);
    return response.data;
};
