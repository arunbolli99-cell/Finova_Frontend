/**
 * src/components/Dashboard/StockDetailPanel.jsx
 * A comprehensive intelligence view for an individual stock.
 * Fixed: Robust optional chaining and null-safety to prevent crashes during data refreshes.
 */
import React, { useState } from 'react';
import { 
  ArrowLeft, TrendingUp, TrendingDown,
  Newspaper, BarChart3, Clock, Plus, Check, Briefcase,
  Layers, CheckCircle, AlertTriangle, PieChart, TrendingUp as GrowthIcon, Trash2
} from 'lucide-react';
import PriceChart from '../Charts/PriceChart';
import NewsFeed from '../News/NewsFeed';
import LoadingSpinner from '../common/LoadingSpinner';
import ErrorCard from '../common/ErrorCard';
import { 
  useQuote, useHistory, useNews, useHoldings
} from '../../hooks/useStock';

const MetricCard = ({ label, value, icon: Icon, colorClass, desc }) => (
  <div className="glass-card p-5 group transition-all">
    <div className="flex justify-between items-start mb-2">
      <div className={`p-2 rounded-xl ${colorClass || 'bg-bg-secondary text-text-muted'} group-hover:scale-110 transition-transform`}>
        <Icon size={16} />
      </div>
      {desc && <div className="text-[10px] font-bold text-text-muted uppercase tracking-widest">{desc}</div>}
    </div>
    <div className="text-[10px] font-bold text-text-muted uppercase tracking-[0.2em] mb-1">{label}</div>
    <div className="text-xl font-black font-mono text-text-primary tracking-tight truncate">{value}</div>
  </div>
);

export default function StockDetailPanel({ symbol, onBack }) {
  const [period, setPeriod] = useState('1mo');
  
  const quote = useQuote(symbol);
  const history = useHistory(symbol, period);
  const news = useNews(symbol);
  const portfolio = useHoldings();
  const isHeld = portfolio.data?.some(h => h.symbol === symbol);

  if (!symbol) return null;

  const handlePortfolioToggle = () => {
    if (isHeld) {
      if (window.confirm(`Are you sure you want to remove ${symbol} from your portfolio?`)) {
        portfolio.remove.mutate(symbol);
      }
    } else {
      portfolio.add.mutate({
        symbol,
        quantity: 1,
        avg_buy_price: quote.data?.price || 0,
        purchase_date: new Date().toISOString().split('T')[0]
      });
    }
  };

  const fmt = (n) => n?.toLocaleString('en-IN') ?? '-';
  const data = quote.data;
  const isUp = data?.change >= 0;

  return (
    <div className="fade-in space-y-8 pb-12">
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 bg-bg-card/50 p-8 rounded-2xl border border-border-subtle backdrop-blur-md shadow-md">
        <div className="flex items-center gap-6">
          <button 
            onClick={onBack}
            className="p-3 rounded-2xl bg-bg-secondary border border-border-subtle hover:border-accent-blue transition-all group"
          >
            <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
          </button>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-4xl font-black tracking-tighter text-text-primary uppercase">{symbol.split('.')[0]}</h1>
              <span className="bg-bg-secondary px-2 py-1 rounded-lg text-[10px] font-bold text-text-muted border border-border-subtle tracking-widest uppercase">
                {data?.exchange || 'NSE'} • {data?.currency || 'INR'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-text-muted">Stock Intelligence Analysis</span>
              <div className="w-1.5 h-1.5 rounded-full bg-accent-green animate-pulse" />
              <span className="text-[10px] font-bold text-accent-green uppercase tracking-widest">Live Markets</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-8">
          <div className="text-right">
             <div className="text-[10px] font-bold text-text-muted uppercase tracking-[0.3em] mb-1">Live Price</div>
             <div className="flex items-end gap-3">
                <span className="text-4xl font-black font-mono text-text-primary">₹{fmt(data?.price)}</span>
                <div className={`flex items-center gap-1 text-sm font-bold mb-1.5 ${isUp ? 'text-accent-green' : 'text-accent-red'}`}>
                   {isUp ? <TrendingUp size={16}/> : <TrendingDown size={16}/>}
                   {isUp ? '+' : ''}{data?.change_percent?.toFixed(2)}%
                </div>
             </div>
          </div>
          <div className="flex gap-3">
             <button 
               onClick={handlePortfolioToggle}
               disabled={portfolio.isLoading || portfolio.add.isPending || portfolio.remove.isPending}
               className={`h-14 px-6 rounded-2xl flex items-center gap-3 font-bold transition-all shadow-md ${
                 isHeld 
                 ? 'bg-accent-blue text-white shadow-[var(--glow-blue)] border-accent-blue' 
                 : 'bg-bg-secondary border border-border-subtle hover:border-accent-blue/50 text-text-primary'
               } disabled:opacity-50`}
             >
                {isHeld ? <Briefcase size={18} /> : <Plus size={18} />}
                {isHeld ? 'In Portfolio' : 'Add to Portfolio'}
             </button>
             {isHeld && (
               <button 
                 onClick={handlePortfolioToggle}
                 className="w-14 h-14 rounded-2xl bg-accent-red/10 border border-accent-red/20 flex items-center justify-center hover:bg-accent-red/20 transition-all text-accent-red shadow-sm"
                 title="Remove from Portfolio"
               >
                  <Trash2 size={20} />
               </button>
             )}
          </div>
        </div>
      </div>

      {/* Main Container: Full Width Intelligence */}
      <div className="space-y-8">
        <div className="space-y-8">
          {/* Price Chart */}
          <div className="min-h-[400px]">
             {history.isLoading ? <LoadingSpinner text="Fetching chart..." /> :
              history.data ? <PriceChart data={history.data.data} symbol={symbol} period={period} onPeriodChange={setPeriod} /> : <ErrorCard message="History unavailable" />}
          </div>

        </div>

      </div>

      {/* Fundamental Analysis Hub (Full Width Above News) */}
      <div className="glass-card-static p-6 lg:p-8 bg-gradient-to-br from-bg-card/50 to-bg-secondary/30 border-border-subtle backdrop-blur-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-12 opacity-[0.03] transition-opacity">
           <PieChart size={300} />
        </div>
        
        <div className="relative z-10 space-y-4">
           <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-border-subtle/50 pb-2">
              <div>
                 <div className="flex items-center gap-3 mb-1">
                    <PieChart size={18} className="text-accent-blue" />
                    <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-text-muted">Fundamental data</h3>
                 </div>
              </div>
           </div>

           {/* 3x3 Grid of Metrics - Box Type */}
           <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { label: 'Market Cap', value: data?.market_cap ? `₹${(data.market_cap / 10000000).toLocaleString('en-IN', {maximumFractionDigits: 0})}` : 'N/A', subValue: data?.market_cap ? 'Cr.' : '', color: 'blue-500' },
                { label: 'Current Price', value: data?.price ? `₹${fmt(data.price)}` : 'N/A', color: 'emerald-500' },
                { label: 'High / Low', value: (data?.fifty_two_week_high && data?.fifty_two_week_low) ? `₹${fmt(data.fifty_two_week_high)} / ${fmt(data.fifty_two_week_low)}` : 'N/A', color: 'indigo-500' },
                { label: 'Stock P/E', value: data?.pe_ratio || 'N/A', color: 'amber-500' },
                { label: 'Book Value', value: data?.book_value ? `₹${data.book_value}` : 'N/A', color: 'purple-500' },
                { label: 'Dividend Yield', value: data?.dividend_yield !== null ? `${data.dividend_yield}%` : 'N/A', color: 'pink-500' }
              ].map((item, idx) => (
                <div 
                  key={idx}
                  className={`p-6 rounded-2xl border border-${item.color}/10 bg-${item.color}/5 transition-all duration-300 group/box hover:border-${item.color}/30 hover:-translate-y-1 hover:shadow-lg hover:shadow-${item.color}/10`}
                >
                   <div className={`text-[10px] font-bold text-text-muted uppercase tracking-[0.2em] mb-2 group-hover/box:text-${item.color} transition-colors`}>{item.label}</div>
                   <div className="flex items-baseline gap-2">
                      <div className={`text-xl font-black font-mono tracking-tighter transition-colors ${item.value === 'N/A' ? 'text-text-muted opacity-40' : 'text-text-primary group-hover/box:text-' + item.color}`}>
                        {item.value}
                      </div>
                      {item.subValue && <span className="text-[10px] font-bold text-text-muted uppercase">{item.subValue}</span>}
                   </div>
                </div>
              ))}
           </div>

           {/* Strengths & Weaknesses (Pros/Cons) */}
           <div className="grid grid-cols-1 md:grid-cols-2 gap-12 pt-12 border-t border-border-subtle/50">
              <div className="space-y-6">
                 <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-accent-green/10 text-accent-green">
                       <CheckCircle size={16} />
                    </div>
                    <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-accent-green">Operational Strengths</h4>
                 </div>
                 <ul className="space-y-4">
                    {data?.analysis?.pros?.map((pro, i) => (
                       <li key={i} className="flex gap-4 group/li">
                          <div className="w-1.5 h-1.5 rounded-full bg-accent-green mt-2 group-hover/li:scale-150 transition-transform" />
                          <p className="text-sm text-text-secondary leading-relaxed font-medium">{pro}</p>
                       </li>
                    ))}
                 </ul>
              </div>

              <div className="space-y-6">
                 <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-accent-red/10 text-accent-red">
                       <AlertTriangle size={16} />
                    </div>
                    <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-accent-red">Potential Risks</h4>
                 </div>
                 <ul className="space-y-4">
                    {data?.analysis?.cons?.map((con, i) => (
                       <li key={i} className="flex gap-4 group/li">
                          <div className="w-1.5 h-1.5 rounded-full bg-accent-red mt-2 group-hover/li:scale-150 transition-transform" />
                          <p className="text-sm text-text-secondary leading-relaxed font-medium">{con}</p>
                       </li>
                    ))}
                 </ul>
              </div>
           </div>
        </div>
      </div>

      {/* Related News & Sentiment */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
           <div className="flex items-center gap-3">
              <Newspaper size={20} className="text-accent-blue" />
              <h3 className="text-xl font-black uppercase tracking-tight">Intelligence & News Feed</h3>
           </div>
           {news.data?.aggregate_sentiment && (
             <div className="flex items-center gap-4 bg-bg-secondary/40 px-4 py-2 rounded-xl border border-border-subtle">
                <div className="text-[10px] font-black uppercase tracking-widest text-text-muted">Market Analysis</div>
                <div className={`text-xs font-black uppercase ${news.data?.aggregate_sentiment?.score > 0 ? 'text-accent-green' : 'text-accent-red'}`}>
                   {news.data?.aggregate_sentiment?.label}
                </div>
             </div>
           )}
        </div>
        
        {news.isLoading ? <LoadingSpinner text="Analyzing news sentiment..." /> :
         news.data ? <NewsFeed data={news.data} /> : <ErrorCard message="News currently unavailable" />}
      </div>
    </div>
  );
}
