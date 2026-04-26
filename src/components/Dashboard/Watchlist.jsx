import React from 'react';
import { Star, TrendingUp, TrendingDown, X } from 'lucide-react';
import { useWatchlist } from '../../hooks/useWatchlist';
import { useMultipleQuotes } from '../../hooks/useStock';

export default function Watchlist({ activeSymbol, onSelectSymbol }) {
  const { watchlist, removeFromWatchlist } = useWatchlist();
  const queries = useMultipleQuotes(watchlist);

  const stocks = queries
    .filter(q => q.data && !q.error)
    .map(q => q.data);

  if (watchlist.length === 0) return (
    <div className="px-4 py-6 text-center border-t border-border-subtle">
      <div className="w-10 h-10 rounded-xl bg-bg-secondary flex items-center justify-center mx-auto mb-3 opacity-40">
        <Star size={18} />
      </div>
      <p className="text-[11px] font-bold text-text-muted uppercase tracking-widest leading-relaxed">
        Your watchlist is empty.<br/>Search stocks to add.
      </p>
    </div>
  );

  const fmt = (n) => n?.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) ?? '-';

  return (
    <div className="border-t border-border-subtle pt-6 flex-1 flex flex-col overflow-hidden">
      <div className="px-4 mb-4 flex items-center justify-between">
        <h4 className="text-[10px] font-black text-text-muted uppercase tracking-[0.2em] m-0">My Watchlist</h4>
        <span className="text-[10px] font-bold bg-accent-blue/10 text-accent-blue px-2 py-0.5 rounded-full border border-accent-blue/10">{watchlist.length}</span>
      </div>

      <div className="flex-1 overflow-y-auto space-y-1.5 px-2 custom-scrollbar pb-6">
        {stocks.map((stock) => {
          const isUp = stock.price >= stock.open;
          const isActive = activeSymbol === stock.symbol;

          return (
            <div 
              key={stock.symbol}
              className={`group flex items-center justify-between p-3 rounded-xl transition-all cursor-pointer border ${
                isActive 
                  ? 'bg-accent-blue/10 border-accent-blue/30 shadow-sm' 
                  : 'hover:bg-bg-secondary border-transparent'
              }`}
              onClick={() => onSelectSymbol(stock.symbol)}
            >
              <div className="flex-1 min-w-0">
                <div className="font-mono font-black text-sm text-text-primary tracking-tight truncate">
                  {stock.symbol.split('.')[0]}
                </div>
                <div className="text-[10px] font-bold text-text-muted uppercase tracking-wider mt-0.5">₹{fmt(stock.price)}</div>
              </div>

              <div className="flex items-center gap-2">
                <div className={`text-[10px] font-black font-mono transition-opacity ${isUp ? 'text-accent-green' : 'text-accent-red'}`}>
                  {isUp ? '+' : ''}{((stock.price - stock.open) / stock.open * 100).toFixed(2)}%
                </div>
                <button 
                  onClick={(e) => { e.stopPropagation(); removeFromWatchlist(stock.symbol); }}
                  className="p-1 rounded-md text-text-muted hover:bg-accent-red/10 hover:text-accent-red opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X size={12} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
