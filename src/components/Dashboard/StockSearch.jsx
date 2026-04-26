import React, { useState } from 'react';
import { Search, ChevronRight, Globe } from 'lucide-react';

export default function StockSearch({ onSearch, currentSymbol }) {
  const [input, setInput] = useState(currentSymbol || '');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim()) {
      let sym = input.trim().toUpperCase();
      if (!sym.includes('.') && !sym.startsWith('^')) {
        sym = `${sym}.NS`;
      }
      onSearch(sym);
    }
  };

  return (
    <div className="w-full flex items-center justify-between gap-6 relative z-50">
      <form onSubmit={handleSubmit} className="flex-1 flex gap-3 relative group">
        <div className="flex-1 relative">
          <input
            type="text"
            placeholder="Search Global Assets (e.g. RELIANCE, TCS, ^NSEI)..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="w-full bg-white border-white/30 hover:border-white border rounded-xl px-6 py-3.5 pl-14 text-sm font-bold text-slate-900 placeholder:text-slate-400 outline-none focus:border-white focus:shadow-[0_0_30px_rgba(255,255,255,0.2)] transition-all"
          />
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-accent-blue transition-colors" size={20} />
          
          {/* Quick Suggestion Hint */}
          <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2 pointer-events-none opacity-0 group-focus-within:opacity-100 transition-opacity">
             <span className="text-[10px] font-black text-slate-500 bg-slate-100 px-2 py-1 rounded border border-slate-200 uppercase tracking-widest">Enter</span>
          </div>
        </div>
        
        <button 
          type="submit"
          className="flex items-center gap-2 px-8 py-3.5 bg-amber-400 hover:bg-amber-500 text-slate-950 rounded-xl font-black border border-amber-500 shadow-lg transition-all active:scale-95 group/btn"
        >
          <Search size={18} className="group-hover/btn:scale-110 transition-transform" />
          <span className="hidden sm:inline">Search</span>
        </button>
      </form>

    </div>
  );
}
