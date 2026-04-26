import React, { useState } from 'react';
import { 
  History, 
  Search, 
  Building2, 
  Globe, 
  PieChart, 
  TrendingUp, 
  TrendingDown, 
  AlertCircle,
  Clock,
  Briefcase,
  ChevronRight,
  Info,
  Target
} from 'lucide-react';
import { useHistoryAnalysis } from '../../hooks/useStock';
import LoadingSpinner from '../common/LoadingSpinner';
import ErrorCard from '../common/ErrorCard';

const MetricTile = ({ label, value, icon: Icon, colorClass }) => (
  <div className="bg-bg-secondary/20 border border-border-subtle p-5 rounded-2xl flex items-center gap-5 group hover:border-accent-blue/40 transition-all hover:bg-bg-secondary/40">
    <div className={`w-12 h-12 rounded-xl ${colorClass} flex items-center justify-center text-white shadow-lg shadow-black/5 group-hover:scale-110 transition-transform`}>
      <Icon size={24} strokeWidth={2.5} />
    </div>
    <div>
      <div className="text-[10px] font-black text-text-muted uppercase tracking-[0.2em] mb-1 opacity-70">{label}</div>
      <div className="text-lg font-black font-mono text-text-primary tracking-tight">{value}</div>
    </div>
  </div>
);

export default function HistoryAnalysisPanel() {
  const [searchInput, setSearchInput] = useState('');
  const [activeSymbol, setActiveSymbol] = useState('');
  
  const { data, isLoading, error } = useHistoryAnalysis(activeSymbol);
  const analysis = data?.data;

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchInput) return;
    
    // Auto-normalize
    let sym = searchInput.trim().toUpperCase();
    if (!sym.includes('.') && !sym.startsWith('^')) {
      sym = `${sym}.NS`;
    }
    setActiveSymbol(sym);
  };

  return (
    <div className="space-y-8 fade-in max-w-6xl mx-auto pb-20">
      {/* ── Search Header ── */}
      <div className="glass-card p-10 flex flex-col items-center text-center relative overflow-hidden">
        <div className="absolute -top-10 -left-10 opacity-[0.03] pointer-events-none">
          <History size={240} />
        </div>
        
        <div className="relative z-10 w-full max-w-2xl">
          <h2 className="text-3xl font-black mb-2 tracking-tight">Stock History Archive</h2>
          <p className="text-text-secondary text-sm mb-8 opacity-80">
            Uncover years of performance data and business DNA before you invest.
          </p>
          
          <form onSubmit={handleSearch} className="relative group">
            <input
              type="text"
              placeholder="Enter Stock Symbol (e.g. RELIANCE, TCS)..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full bg-bg-card border border-border-subtle rounded-2xl px-6 py-4 pl-14 text-lg font-bold text-text-primary outline-none focus:border-accent-blue focus:shadow-[var(--glow-blue)] transition-all group-hover:border-border-bright"
            />
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-text-muted group-focus-within:text-accent-blue transition-colors" size={24} />
            <button 
              type="submit"
              className="absolute right-3 top-1/2 -translate-y-1/2 bg-accent-blue text-white px-6 py-2 rounded-xl font-bold text-sm hover:scale-105 active:scale-95 transition-all shadow-lg"
            >
              Analyze
            </button>
          </form>
        </div>
      </div>

      {isLoading && <LoadingSpinner text="Consulting archives and calculating yearly returns..." />}
      {error && <ErrorCard message={error.message} />}

      {analysis && (
        <div className="space-y-8">
          {/* ── Top Row: Company DNA & Ratios side-by-side ── */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Column 1 & 2: Company DNA (2/3 width) */}
            <div className="lg:col-span-2 glass-card p-8">
              <div className="flex flex-col md:flex-row gap-8">
                <div className="flex-1 space-y-6">
                  <div className="flex items-center gap-4 mb-2">
                    <div className="w-14 h-14 rounded-2xl bg-accent-blue/10 flex items-center justify-center text-accent-blue">
                      <Building2 size={28} />
                    </div>
                    <div>
                      <h3 className="text-3xl font-black m-0 leading-tight">{analysis.profile.name}</h3>
                      <div className="flex items-center gap-2 text-xs font-bold text-text-muted mt-1 uppercase tracking-wide">
                        <span className="text-accent-blue">{analysis.profile.sector}</span>
                        <span className="opacity-30">•</span>
                        <span>{analysis.profile.industry}</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-5 bg-bg-secondary/40 rounded-2xl border border-border-subtle/50 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                       <div className="w-10 h-10 rounded-full bg-accent-blue/10 flex items-center justify-center text-accent-blue">
                          <History size={18} />
                       </div>
                       <div>
                          <div className="text-[10px] font-bold text-text-muted uppercase tracking-[0.2em]">Market Tenure</div>
                          <div className="text-xl font-black text-text-primary mt-0.5">{analysis.total_years_listed} Years</div>
                       </div>
                    </div>
                    <div className="text-[10px] font-bold text-text-muted bg-bg-card px-3 py-1.5 rounded-full border border-border-subtle">
                       SINCE LISTING
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between border-b border-border-subtle pb-2">
                      <div className="flex items-center gap-2 text-text-muted">
                        <Briefcase size={14} />
                        <span className="text-[10px] font-bold uppercase tracking-widest">Business Summary</span>
                      </div>
                      {analysis.profile.website !== 'N/A' && (
                        <a href={analysis.profile.website} target="_blank" rel="noreferrer" className="text-accent-blue hover:underline p-1 hover:bg-accent-blue/10 rounded-md transition-colors">
                          <Globe size={16} />
                        </a>
                      )}
                    </div>
                    <p className="text-sm text-text-secondary leading-relaxed opacity-90">
                      {analysis.profile.summary}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Column 3: Key Investor Ratios (1/3 width) */}
            <div className="lg:col-span-1 glass-card p-8 flex flex-col">
              <div className="flex items-center gap-2 mb-8 border-b border-border-subtle pb-4">
                 <PieChart size={18} className="text-accent-blue" />
                 <h4 className="m-0 text-sm font-black uppercase tracking-widest">Key Investor Ratios</h4>
              </div>
              <div className="grid grid-cols-1 gap-4 flex-1">
                <MetricTile label="Market Cap" value={`₹${(analysis.stats.market_cap / 10000000).toFixed(0)}Cr`} icon={PieChart} colorClass="bg-accent-blue" />
                <MetricTile label="Trailing P/E" value={analysis.stats.trailing_pe?.toFixed(2) || 'N/A'} icon={TrendingUp} colorClass="bg-purple-500" />
                <MetricTile label="Dividend Yield" value={`${analysis.stats.dividend_yield?.toFixed(2)}%`} icon={Target} colorClass="bg-accent-green" />
                <MetricTile label="Price-to-Book" value={analysis.stats.price_to_book?.toFixed(2) || 'N/A'} icon={Briefcase} colorClass="bg-cyan-500" />
              </div>
            </div>
          </div>

          {/* ── Bottom Row: Yearly Returns (Full Width) ── */}
          <div className="space-y-6">
            <div className="glass-card p-0 overflow-hidden border-border-subtle shadow-xl">
              <div className="px-8 py-6 border-b border-border-subtle bg-bg-secondary/30 flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Clock size={24} className="text-accent-blue" />
                  <div>
                    <h4 className="text-base font-black uppercase tracking-wider m-0">Performance Record</h4>
                    <p className="text-[10px] text-text-muted font-bold m-0 mt-0.5">COMPLETE YEARLY HISTORY SINCE LISTING</p>
                  </div>
                </div>
                <div className="flex items-center gap-6 bg-bg-card/50 px-4 py-2 rounded-xl border border-border-subtle">
                   <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full bg-accent-green shadow-[0_0_8px_rgba(34,197,94,0.5)]" />
                      <span className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Profitable year</span>
                   </div>
                   <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full bg-accent-red shadow-[0_0_8px_rgba(239,68,68,0.5)]" />
                      <span className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Negative year</span>
                   </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-bg-secondary/50 text-text-muted text-[11px] uppercase font-bold tracking-[0.2em] text-left">
                      <th className="px-8 py-5">Financial Year</th>
                      <th className="px-8 py-5">Closing Price</th>
                      <th className="px-8 py-5 text-right">Annual Return</th>
                      <th className="px-8 py-5">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analysis.yearly_performance.map((item, idx) => {
                      const isPositive = item.return_pct >= 0;
                      const isOrigin = idx === analysis.yearly_performance.length - 1;
                      
                      return (
                        <tr key={item.year} className="border-b border-border-subtle hover:bg-accent-blue/5 transition-all group">
                          <td className="px-8 py-5">
                            <div className="flex items-center gap-3">
                               <div className="w-2 h-2 rounded-full border-2 border-border-bright group-hover:border-accent-blue transition-colors" />
                               <span className="font-black font-mono text-base text-text-primary">{item.year}</span>
                            </div>
                          </td>
                          <td className="px-8 py-5 font-mono text-sm text-text-secondary">₹{item.close.toLocaleString()}</td>
                          <td className={`px-8 py-5 text-right font-black font-mono text-base ${
                            isOrigin ? 'text-text-muted' : 
                            isPositive ? 'text-accent-green' : 'text-accent-red'
                          }`}>
                            {isOrigin ? '—' : (isPositive ? '+' : '') + item.return_pct.toFixed(2) + '%'}
                          </td>
                          <td className="px-8 py-5">
                            <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest ${
                              isOrigin ? 'bg-bg-secondary text-text-muted' :
                              isPositive ? 'bg-accent-green/10 text-accent-green' : 'bg-accent-red/10 text-accent-red'
                            }`}>
                              {isOrigin ? 'Origin' : (isPositive ? <TrendingUp size={14}/> : <TrendingDown size={14}/>)}
                              {isOrigin ? 'LISTING YEAR' : (isPositive ? 'GROWTH' : 'DECLINE')}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Note at bottom */}
            <div className="bg-gradient-to-r from-accent-blue/10 to-transparent border-l-4 border-accent-blue p-8 rounded-2xl">
               <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-accent-blue/20 flex items-center justify-center text-accent-blue shrink-0">
                     <Info size={24} />
                  </div>
                  <div>
                     <h5 className="m-0 text-lg font-black mb-1">Company Performance Note</h5>
                     <p className="m-0 text-sm text-text-secondary leading-relaxed opacity-80 max-w-4xl">
                       This archive tracks {analysis.total_years_listed} years of market data for {analysis.profile.name}. 
                       For a sound investment, analyze the consistency of returns in the table above. 
                       Companies in the {analysis.profile.sector} sector often show cyclical patterns; compare these returns with its P/E ratio ({analysis.stats.trailing_pe?.toFixed(1) || 'N/A'}) to judge valuation.
                     </p>
                  </div>
               </div>
            </div>
          </div>
        </div>
      )}

      {!analysis && !isLoading && (
        <div className="glass-card p-20 flex flex-col items-center opacity-40">
           <AlertCircle size={48} className="mb-4" />
           <p className="text-lg font-medium">Ready for research? Enter a symbol above.</p>
        </div>
      )}
    </div>
  );
}
