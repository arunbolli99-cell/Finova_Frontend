import React from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, ReferenceLine, AreaChart, Area 
} from 'recharts';

export const RSIChart = ({ data }) => {
  return (
    <div className="glass-card p-6 border-border-subtle bg-bg-card/30">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h4 className="text-sm font-black uppercase tracking-widest m-0">Relative Strength Index (RSI)</h4>
          <p className="text-[10px] text-text-muted font-bold m-0 mt-1 uppercase tracking-wider">Momentum Indicator • 14 Period</p>
        </div>
        <div className="flex gap-4">
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-accent-red" />
            <span className="text-[10px] font-bold text-text-muted uppercase">Overbought (70)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-accent-green" />
            <span className="text-[10px] font-bold text-text-muted uppercase">Oversold (30)</span>
          </div>
        </div>
      </div>
      
      <div className="h-[200px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" opacity={0.1} />
            <XAxis 
              dataKey="date" 
              hide={true}
            />
            <YAxis 
              domain={[0, 100]} 
              tick={{ fontSize: 10, fill: 'var(--text-muted)' }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip 
              contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-bright)', borderRadius: '12px' }}
              labelStyle={{ display: 'none' }}
            />
            <ReferenceLine y={70} stroke="var(--accent-red)" strokeDasharray="3 3" opacity={0.5} />
            <ReferenceLine y={30} stroke="var(--accent-green)" strokeDasharray="3 3" opacity={0.5} />
            <Line 
              type="monotone" 
              dataKey="rsi" 
              stroke="var(--accent-blue)" 
              strokeWidth={2} 
              dot={false} 
              animationDuration={1000}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export const MACDChart = ({ data }) => {
  return (
    <div className="glass-card p-6 border-border-subtle bg-bg-card/30">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h4 className="text-sm font-black uppercase tracking-widest m-0">MACD</h4>
          <p className="text-[10px] text-text-muted font-bold m-0 mt-1 uppercase tracking-wider">Trend-Following Momentum • 12, 26, 9</p>
        </div>
      </div>
      
      <div className="h-[200px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" opacity={0.1} />
            <XAxis dataKey="date" hide={true} />
            <YAxis tick={{ fontSize: 10, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
            <Tooltip 
              contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-bright)', borderRadius: '12px' }}
              labelStyle={{ display: 'none' }}
            />
            <Area 
              type="monotone" 
              dataKey="macd_hist" 
              fill={(d) => d >= 0 ? 'var(--accent-green)' : 'var(--accent-red)'} 
              stroke="none"
              opacity={0.3}
            />
            <Line type="monotone" dataKey="macd" stroke="var(--accent-blue)" strokeWidth={1.5} dot={false} />
            <Line type="monotone" dataKey="macd_signal" stroke="var(--accent-cyan)" strokeWidth={1.5} dot={false} strokeDasharray="3 3" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
