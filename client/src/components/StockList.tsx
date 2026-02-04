import React, { useState, useEffect } from 'react';
import { getStocks, syncSymbols, syncStock, type Ticker } from '../api';
import { Button } from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandList
} from '@/components/ui/command';
import { Command as CommandPrimitive } from 'cmdk';
import { Search, RefreshCw } from 'lucide-react';

interface StockListProps {
  onSelectStock: (symbol: string) => void;
}

export const StockList: React.FC<StockListProps> = ({ onSelectStock }) => {
  const [tickers, setTickers] = useState<Ticker[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    fetchStocks();
  }, [query]);

  const fetchStocks = async () => {
    try {
      const data = await getStocks(query);
      setTickers(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSyncSymbols = async () => {
    setSyncing(true);
    try {
      await syncSymbols();
      await fetchStocks();
      // alert('Symbols synced successfully!');
    } catch (err) {
      console.error(err);
      alert('Failed to sync symbols');
    } finally {
      setSyncing(false);
    }
  };

  const handleStockClick = async (symbol: string) => {
    setLoading(true);
    try {
      // First sync the stock data (smart update)
      await syncStock(symbol);
      // Then notify parent to load chart
      onSelectStock(symbol);
    } catch (err) {
      console.error(err);
      alert(`Failed to load data for ${symbol}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-[300px] border-r border-border h-full bg-sidebar text-sidebar-foreground flex flex-col overflow-hidden">
      <Command shouldFilter={false} className="rounded-none h-full bg-transparent">
        <div className="flex items-center border-b px-3" cmdk-input-wrapper="">
          <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
          <CommandPrimitive.Input
            placeholder="Search..."
            value={query}
            onValueChange={setQuery}
            className="flex h-11 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"
          />
          <Button
            onClick={handleSyncSymbols}
            disabled={syncing}
            variant="ghost"
            size="icon"
            className="h-8 w-8"
          >
            {syncing ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
          </Button>
        </div>

        <CommandList className="h-full max-h-full">
          {tickers.length === 0 && <CommandEmpty>No results found.</CommandEmpty>}
          {loading && (
            <div className="p-4 text-sm text-center text-muted-foreground">Loading data...</div>
          )}
          <CommandGroup>
            {tickers.map((ticker) => (
              <CommandItem
                key={ticker.id}
                onSelect={() => handleStockClick(ticker.symbol)}
                className="cursor-pointer"
              >
                <div className="flex flex-col items-start w-full">
                  <span className="font-bold">{ticker.symbol}</span>
                  <span className="text-muted-foreground text-xs">({ticker.name})</span>
                </div>
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </Command>
    </div>
  );
};
