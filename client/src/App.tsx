import { useState } from 'react';

import { getStockHistory, type StockData } from './api';
import { StockChart } from './components/StockChart';
import { StockList } from './components/StockList';

function App() {
  const [symbol, setSymbol] = useState('');
  const [data, setData] = useState<StockData[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="flex h-screen w-full bg-background text-foreground overflow-hidden">
      <StockList
        onSelectStock={async (sym) => {
          setSymbol(sym);
          setLoading(true);
          setError(null);
          try {
            const history = await getStockHistory(sym);
            setData(history);
          } catch (err: any) {
            console.error(err);
            setError('Failed to fetch history');
          } finally {
            setLoading(false);
          }
        }}
      />

      <main className="flex-1 flex flex-col p-6 overflow-hidden">
        <h1 className="text-3xl font-bold tracking-tight mb-6 text-primary">Stock Chart App</h1>

        {loading && <div className="text-sm text-muted-foreground mb-4">Loading chart data...</div>}
        {error && <div className="text-red-500 mb-4">{error}</div>}

        <div className="flex-1 bg-card border border-border rounded-lg shadow-sm p-4 overflow-hidden relative">
          {data.length > 0 ? (
            <div className="w-full h-full">
              <StockChart data={data} symbol={symbol.toUpperCase()} />
            </div>
          ) : (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              Select a stock from the list to view chart.
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
