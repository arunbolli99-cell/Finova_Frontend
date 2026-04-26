import React, { useMemo } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { useMultipleQuotes } from '../../hooks/useStock';

const TICKER_SYMBOLS = [
  'RELIANCE.NS', 'TCS.NS', 'HDFCBANK.NS', 'INFY.NS', 'ICICIBANK.NS',
  'SBIN.NS', 'BHARTIARTL.NS', 'ITC.NS', 'LT.NS', 'BAJFINANCE.NS',
  'TATAMOTORS.NS', 'SUNPHARMA.NS', 'AXISBANK.NS', 'WIPRO.NS', 'ADANIENT.NS'
];

export default function StockTicker() {
  const queries = useMultipleQuotes(TICKER_SYMBOLS);
  
  const stocks = useMemo(() => {
    return queries
      .filter(q => q.data && !q.error)
      .map(q => q.data);
  }, [queries]);

  if (stocks.length === 0) return null;

  // Duplicate the list for seamless infinite scroll
  const displayStocks = [...stocks, ...stocks];

  return (
    <div className="w-full bg-bg-secondary border-y border-border-subtle h-10 flex items-center relative group shadow-sm overflow-hidden">
      <div className="flex items-center gap-10 animate-marquee whitespace-nowrap">
        {displayStocks.map((stock, idx) => {
          const isUp = stock.price >= stock.open;
          const changePct = stock.open ? ((stock.price - stock.open) / stock.open * 100) : 0;
          
          return (
            <div key={`${(stock.symbol || stock._symbol)}-${idx}`} className="flex items-center gap-3 cursor-pointer hover:scale-105 transition-transform">
              <span className="font-black text-[11px] tracking-widest text-text-primary uppercase">
                {(stock.symbol || stock._symbol || '').split('.')[0]}
              </span>
              <span className="font-mono text-[11px] font-extrabold text-text-secondary">₹{stock.price?.toLocaleString('en-IN', { minimumFractionDigits: 2 }) || '0.00'}</span>
              <div className={`flex items-center gap-1 text-[10px] font-black ${isUp ? 'text-accent-green' : 'text-accent-red'}`}>
                {isUp ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                {isUp ? '+' : ''}{changePct.toFixed(2)}%
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
