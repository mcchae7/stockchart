import React from 'react';
import Plot from 'react-plotly.js';
import type { StockData } from '../api';

interface StockChartProps {
  data: StockData[];
  symbol: string;
}

export const StockChart: React.FC<StockChartProps> = ({ data, symbol }) => {
  if (!data || data.length === 0) {
    return <div className="text-center p-4 text-muted-foreground">No data to display</div>;
  }

  const dates = data.map((d) => d.date);
  const open = data.map((d) => d.open);
  const high = data.map((d) => d.high);
  const low = data.map((d) => d.low);
  const close = data.map((d) => d.close);
  const volume = data.map((d) => d.volume);
  const tradingValue = data.map((d) => d.trading_value);

  // Calculate default range (last 5 years)
  const endDate = new Date(dates[dates.length - 1]);
  const startDate = new Date(endDate);
  startDate.setFullYear(startDate.getFullYear() - 5);

  const defaultRange = [startDate.toISOString().split('T')[0], endDate.toISOString().split('T')[0]];

  // Determine increasing/decreasing colors for volume bars to match candles
  const colors = close.map((c, i) => {
    if (i === 0) return '#22c55e'; // default green
    return c >= close[i - 1] ? '#22c55e' : '#ef4444'; // green : red
  });

  return (
    <div className="w-full h-full">
      <Plot
        data={[
          // 1. Candlestick Chart (Main)
          {
            x: dates,
            open: open,
            high: high,
            low: low,
            close: close,
            type: 'candlestick',
            name: 'Price',
            increasing: { line: { color: '#22c55e' } }, // Green
            decreasing: { line: { color: '#ef4444' } }, // Red
            xaxis: 'x',
            yaxis: 'y'
          },
          // 2. Volume Chart
          {
            x: dates,
            y: volume,
            type: 'bar',
            name: 'Volume',
            marker: { color: colors },
            xaxis: 'x', // Shared x-axis
            yaxis: 'y2'
          },
          // 3. Trading Value Chart
          {
            x: dates,
            y: tradingValue,
            type: 'bar',
            name: 'Trading Value',
            marker: { color: '#3b82f6' }, // Blue
            xaxis: 'x', // Shared x-axis
            yaxis: 'y3'
          }
        ]}
        layout={{
          title: {
            text: `${symbol} Technical Analysis`,
            font: { color: '#e4e4e7' }
          },
          autosize: true,
          grid: {
            rows: 3,
            columns: 1,
            pattern: 'independent'
          },
          // Layout configuration for 3 stacked plots
          // Y-axis domains (height percentages)
          yaxis: {
            domain: [0.5, 1], // Top 50% for Price
            title: { text: 'Price' },
            autorange: true,
            fixedrange: false
          },
          yaxis2: {
            domain: [0.25, 0.45], // Middle 20% for Volume
            title: { text: 'Volume' },
            range: [0, Math.max(...volume) * 1.1] // Add some padding
          },
          yaxis3: {
            domain: [0, 0.2], // Bottom 20% for Value
            title: { text: 'Value' }
          },
          // Shared X-axis
          xaxis: {
            range: defaultRange,
            rangeslider: { visible: true },
            anchor: 'y3', // Link to bottom axis
            type: 'date',
            title: { text: 'Date' }
          },
          // Dark Theme Styling
          paper_bgcolor: 'rgba(0,0,0,0)', // Transparent
          plot_bgcolor: 'rgba(0,0,0,0)', // Transparent
          font: { color: '#a1a1aa' }, // muted-foreground color
          showlegend: false,
          dragmode: 'zoom', // Enable zooming
          hovermode: 'x unified' // Show all values on hover
        }}
        useResizeHandler={true}
        style={{ width: '100%', height: '100%' }}
        config={{ responsive: true, displayModeBar: true }}
      />
    </div>
  );
};
