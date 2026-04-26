import React from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { TrendingUp, Clock, BarChart3 } from 'lucide-react';

const PERIODS = [
  { id: '1mo', label: '1M' },
  { id: '3mo', label: '3M' },
  { id: '6mo', label: '6M' },
  { id: '1y',  label: '1Y' },
  { id: '2y',  label: '2Y' },
  { id: '5y',  label: '5Y' },
  { id: 'max', label: 'MAX' },
];

export default function PriceChart({ data, symbol, period, onPeriodChange }) {
  if (!data || data.length === 0) return null;

  const lastPrice = data[data.length - 1].close;
  const firstPrice = data[0].close;
  const change = lastPrice - firstPrice;
  const changePct = (change / firstPrice) * 100;
  const isUp = change >= 0;

  return (
    <div className="glass-card-static overflow-hidden border-border-subtle bg-bg-card/50">
      <div className="p-6 border-b border-border-subtle flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-accent-blue/10 flex items-center justify-center text-accent-blue shadow-[var(--glow-blue)]">
            <TrendingUp size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1.5">
               <BarChart3 size={14} className="text-accent-blue" />
               <span className="text-[10px] font-black uppercase tracking-[0.3em] text-text-muted">Interactive Price History</span>
            </div>
            <div className="flex items-baseline gap-2">
              <h3 className="text-3xl font-black m-0 tracking-tighter uppercase">{symbol.split('.')[0]}</h3>
              <span className="text-[10px] font-bold text-text-muted uppercase tracking-widest">{period} Analysis</span>
            </div>
            <div className="flex items-center gap-3 mt-1">
              <span className={`text-sm font-black font-mono ${isUp ? 'text-accent-green' : 'text-accent-red'}`}>
                {isUp ? '+' : ''}{changePct.toFixed(2)}%
              </span>
              <span className="text-text-muted text-[10px] font-bold uppercase tracking-widest">Growth since {data[0].date}</span>
            </div>
          </div>
        </div>

        <div className="flex gap-1.5 bg-bg-secondary p-1 rounded-xl border border-border-subtle">
          {PERIODS.map((p) => (
            <button
              key={p.id}
              onClick={() => onPeriodChange(p.id)}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-black transition-all ${
                period === p.id 
                  ? 'bg-bg-card text-accent-blue shadow-sm border border-border-subtle' 
                  : 'text-text-muted hover:text-text-primary'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="h-[350px] w-full p-4 pr-6 pt-8">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--accent-blue)" stopOpacity={0.15}/>
                <stop offset="95%" stopColor="var(--accent-blue)" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" opacity={0.1} />
            <XAxis 
              dataKey="date" 
              tick={{ fontSize: 10, fill: 'var(--text-muted)' }}
              axisLine={false}
              tickLine={false}
              minTickGap={30}
            />
            <YAxis 
              domain={['auto', 'auto']}
              tick={{ fontSize: 10, fill: 'var(--text-muted)' }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(val) => `₹${val.toLocaleString()}`}
            />
            <Tooltip 
              contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-bright)', borderRadius: '12px', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}
              formatter={(val) => [`₹${val.toLocaleString()}`, 'Closing Price']}
            />
            <Area 
              type="monotone" 
              dataKey="close" 
              stroke="var(--accent-blue)" 
              strokeWidth={3} 
              fillOpacity={1} 
              fill="url(#colorPrice)" 
              animationDuration={1500}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
