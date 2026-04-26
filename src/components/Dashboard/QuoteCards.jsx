import React from 'react';
import { 
  TrendingUp, TrendingDown, DollarSign, Activity, 
  BarChart3, Hash, Calendar, Layers 
} from 'lucide-react';

const QuoteCard = ({ label, value, icon: Icon, colorClass, subtext }) => (
  <div className="glass-card p-5 group transition-all">
    <div className="flex justify-between items-start mb-3">
      <div className={`p-2.5 rounded-xl ${colorClass || 'bg-accent-blue/10 text-accent-blue'} group-hover:scale-110 transition-transform`}>
        <Icon size={18} />
      </div>
      {subtext && <div className="text-[10px] font-bold text-text-muted uppercase tracking-widest">{subtext}</div>}
    </div>
    <div className="text-[10px] font-bold text-text-muted uppercase tracking-[0.2em] mb-1">{label}</div>
    <div className="text-xl font-black font-mono text-text-primary tracking-tight">{value}</div>
  </div>
);

export default function QuoteCards({ data }) {
  if (!data) return null;

  const isUp = data.change >= 0;
  const changeColor = isUp ? 'text-accent-green' : 'text-accent-red';
  const bgChangeColor = isUp ? 'bg-accent-green/10 text-accent-green' : 'bg-accent-red/10 text-accent-red';

  const fmt = (n) => n?.toLocaleString('en-IN') ?? '-';

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 fade-in">
      {/* Price Main */}
      <div className="glass-card col-span-2 p-6 flex items-center justify-between border-border-subtle bg-gradient-to-br from-bg-card to-bg-secondary/30">
        <div className="flex items-center gap-5">
          <div className={`w-14 h-14 rounded-2xl ${bgChangeColor} flex items-center justify-center shadow-lg`}>
            {isUp ? <TrendingUp size={28} /> : <TrendingDown size={28} />}
          </div>
          <div>
             <div className="text-[10px] font-bold text-text-muted uppercase tracking-[0.3em] mb-1">Live Market Price</div>
             <div className="text-4xl font-black font-mono text-text-primary tracking-tighter">₹{fmt(data.price)}</div>
          </div>
        </div>
        <div className="text-right">
           <div className={`text-xl font-black font-mono ${changeColor}`}>
              {isUp ? '+' : ''}{fmt(data.change)}
           </div>
           <div className={`text-[11px] font-black uppercase tracking-widest ${changeColor} opacity-80 mt-1`}>
              {isUp ? <TrendingUp size={12} className="inline mr-1"/> : <TrendingDown size={12} className="inline mr-1"/>}
              {isUp ? '+' : ''}{data.change_percent?.toFixed(2)}%
           </div>
        </div>
      </div>

      <QuoteCard label="Day High" value={`₹${fmt(data.day_high)}`} icon={BarChart3} subtext="TODAY" />
      <QuoteCard label="Day Low" value={`₹${fmt(data.day_low)}`} icon={Activity} subtext="TODAY" />
      
      <QuoteCard label="Market Cap" value={`₹${(data.market_cap / 10000000).toFixed(0)}Cr`} icon={Layers} colorClass="bg-purple-500/10 text-purple-500" />
      <QuoteCard label="P/E Ratio" value={data.pe_ratio?.toFixed(2) || 'N/A'} icon={Hash} colorClass="bg-amber-500/10 text-amber-500" />
      <QuoteCard label="52W High" value={`₹${fmt(data['52_week_high'])}`} icon={Calendar} colorClass="bg-cyan-500/10 text-cyan-500" />
      <QuoteCard label="52W Low" value={`₹${fmt(data['52_week_low'])}`} icon={Calendar} colorClass="bg-red-500/10 text-red-500" />
    </div>
  );
}
