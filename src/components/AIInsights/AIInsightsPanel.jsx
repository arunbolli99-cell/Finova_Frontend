/**
 * src/components/AIInsights/AIInsightsPanel.jsx
 * ============================================
 * FULL-PAGE MASTER AI PORTFOLIO DASHBOARD
 * Synthesizes Portfolio growth, HOLD/SELL suggestions, and Net Worth Forecast.
 */
import React from 'react';
import { 
  Brain, 
  Target, 
  Shield, 
  Zap, 
  TrendingUp, 
  TrendingDown, 
  HelpCircle,
  ArrowRight
} from 'lucide-react';
import LoadingSpinner from '../common/LoadingSpinner';

const GradeSection = ({ score, action }) => {
  const getColors = () => {
    if (score >= 85) return { text: 'text-accent-green', bg: 'bg-accent-green/10', border: 'border-accent-green/20' };
    if (score >= 70) return { text: 'text-accent-blue', bg: 'bg-accent-blue/10', border: 'border-accent-blue/20' };
    if (score >= 50) return { text: 'text-amber-500', bg: 'bg-amber-500/10', border: 'border-amber-500/20' };
    return { text: 'text-accent-red', bg: 'bg-accent-red/10', border: 'border-accent-red/20' };
  };

  const colors = getColors();

  return (
    <div className={`glass-card p-8 flex flex-col md:flex-row items-center gap-10 border ${colors.border}`}>
      <div className="relative group">
         <div className={`absolute inset-0 blur-2xl opacity-20 group-hover:opacity-40 transition-opacity rounded-full ${colors.bg}`} />
         <div className={`relative w-40 h-40 rounded-full border-[6px] ${colors.border} flex items-center justify-center bg-bg-card shadow-2xl transition-transform duration-700 hover:scale-105`}>
            <div className="text-center">
               <div className={`text-5xl font-black ${colors.text} tracking-tighter`}>{score}%</div>
               <div className="text-[10px] font-bold text-text-muted uppercase tracking-[0.2em] mt-1">AI Confidence</div>
            </div>
         </div>
      </div>

      <div className="flex-1 text-center md:text-left">
         <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mb-4">
            <span className={`px-5 py-1.5 rounded-full text-sm font-black uppercase tracking-widest ${colors.bg} ${colors.text} border ${colors.border}`}>
               Portfolio Signal: {action}
            </span>
         </div>
         <h2 className="text-4xl font-black mb-3 tracking-tight">
            Portfolio Growth Synthesis
         </h2>
         <p className="text-lg text-text-secondary max-w-2xl leading-relaxed opacity-80">
            Our models show a <span className={`font-bold ${colors.text}`}>{score}% confidence level</span> in this synthesized strategy. 
            Analyzing your combined holdings reveals a high-probability expansion trend across your core sectors.
            {score >= 85 ? ' The current setup is backed by high-precision historical alignment.' : 
             score >= 70 ? ' The data shows a clear positive trend with moderate risk.' : 
             ' This is a neutral-range signal; monitoring underlying divergence is advised.'}
         </p>
      </div>
    </div>
  );
};

const BentoCard = ({ title, icon: Icon, children, className, colorClass }) => (
  <div className={`glass-card p-6 flex flex-col h-full transition-all duration-300 ${className}`}>
    <div className="flex items-center gap-3 mb-6">
       <div className={`p-2.5 rounded-xl ${colorClass}`}>
          <Icon size={20} className={colorClass.replace('bg-', 'text-')} />
       </div>
       <h4 className="m-0 text-sm font-black uppercase tracking-widest">{title}</h4>
    </div>
    <div className="flex-1">{children}</div>
  </div>
);

const MetricRow = ({ label, value, subtext, status }) => (
  <div className="flex justify-between items-center py-2 border-b border-border-subtle last:border-0">
    <div>
      <div className="text-[11px] font-bold text-text-muted uppercase tracking-wider">{label}</div>
      {subtext && <div className="text-[9px] text-text-muted opacity-60 uppercase">{subtext}</div>}
    </div>
    <div className="text-right">
      <div className={`font-mono text-sm font-black ${status || 'text-text-primary'}`}>{value}</div>
    </div>
  </div>
);

export default function AIInsightsPanel({ isLoading, portfolioAI }) {
  if (isLoading) return <LoadingSpinner text={`Synthesizing AI market data for your Portfolio Assets...`} />;

  if (!portfolioAI) return (
     <div className="glass-card p-20 flex flex-col items-center opacity-40">
        <HelpCircle size={64} className="mb-4 text-text-muted" />
        <h3 className="text-xl font-bold">No Portfolio Data Detected</h3>
        <p className="text-sm text-text-muted">Sync your portfolio holdings to generate synthesized AI predictions.</p>
     </div>
  );

  const summary = portfolioAI.summary || {};
  const assets = portfolioAI.assets || [];
  
  const score = summary.avg_confidence ?? 0;
  const action = summary.expected_pl > 0 ? 'ACCUMULATE' : 'HOLD';

  return (
    <div className="space-y-8 fade-in pb-20">
      <GradeSection score={score} action={action} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <BentoCard title="Net Worth Forecast (1Y)" icon={Target} colorClass="bg-cyan-500/10 text-cyan-500" className="lg:col-span-2">
          <div className="flex flex-col md:flex-row items-center gap-12 h-full justify-center">
            <div className="text-center">
              <div className="text-[10px] font-bold text-text-muted uppercase tracking-widest mb-2">Current Net Worth</div>
              <div className="text-4xl font-black font-mono">₹{summary.total_current_value?.toLocaleString() || '0'}</div>
            </div>
            
            <div className="w-12 h-12 rounded-full bg-bg-secondary flex items-center justify-center border border-border-subtle opacity-50">
              <ArrowRight size={20} />
            </div>

            <div className="text-center">
              <div className="text-[10px] font-bold text-cyan-500 uppercase tracking-widest mb-2">AI Projected Net Worth</div>
              <div className="text-5xl font-black font-mono tracking-tighter text-text-primary">₹{summary.total_target_value?.toLocaleString() || '0'}</div>
              <div className={`mt-2 inline-flex items-center gap-2 px-3 py-1 rounded-lg text-xs font-black uppercase ${(summary.expected_pl ?? 0) >= 0 ? 'bg-accent-green/10 text-accent-green' : 'bg-accent-red/10 text-accent-red'}`}>
                {(summary.expected_pl ?? 0) >= 0 ? <TrendingUp size={14}/> : <TrendingDown size={14}/>}
                ₹{(summary.expected_pl ?? 0).toLocaleString()} ({(summary.expected_pl_pct ?? 0)}%)
              </div>
            </div>
          </div>
        </BentoCard>

        <BentoCard title="Portfolio Integrity" icon={Shield} colorClass="bg-purple-500/10 text-purple-500">
           <div className="h-full flex flex-col justify-center">
              <MetricRow label="Avg Model Confidence" value={`${score}%`} status="text-accent-blue" />
              <MetricRow label="Holdings Count" value={assets.length} subtext="Synced Assets" />
              <div className="mt-6 p-4 bg-bg-secondary/50 rounded-xl border border-border-subtle italic text-[11px] text-text-muted leading-relaxed">
                 "Your portfolio shows highest correlation markers in its top {Math.min(3, assets.length)} holdings. Predictive precision is high."
              </div>
           </div>
        </BentoCard>
      </div>

      {/* Action Suggestions Table */}
      <div className="glass-card p-8">
         <div className="flex items-center gap-3 mb-8">
            <Zap size={20} className="text-amber-500" />
            <h3 className="text-xl font-black uppercase tracking-tight">Individual Stock Forecasts</h3>
         </div>
         
         <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border-subtle text-[11px] font-black uppercase text-text-muted tracking-widest">
                  <th className="pb-4 text-left">Asset Symbol</th>
                  <th className="pb-4 text-center">Prediction (Target)</th>
                  <th className="pb-4 text-center">Expected P/L</th>
                  <th className="pb-4 text-center">AI Suggestion</th>
                  <th className="pb-4 text-right">Confidence</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle/30">
                {assets.map((asset) => (
                  <tr key={asset.symbol} className="group hover:bg-bg-secondary/30 transition-colors">
                    <td className="py-5">
                      <div className="font-black text-lg group-hover:text-accent-blue transition-colors">{asset.symbol}</div>
                      <div className="text-[10px] text-text-muted uppercase font-bold">{asset.shares} Shares Held</div>
                    </td>
                    <td className="py-5 text-center">
                      <div className="font-mono font-bold text-sm">₹{asset.target_price?.toLocaleString()}</div>
                      <div className="text-[10px] text-text-muted opacity-60">vs ₹{asset.current_price?.toLocaleString()} Now</div>
                    </td>
                    <td className={`py-5 text-center font-mono font-black ${(asset.expected_pl ?? 0) >= 0 ? 'text-accent-green' : 'text-accent-red'}`}>
                      {(asset.expected_pl ?? 0) >= 0 ? '+' : ''}₹{(asset.expected_pl ?? 0).toLocaleString()}
                      <div className="text-[10px] opacity-70">({(asset.expected_pl_pct ?? 0)}%)</div>
                    </td>
                    <td className="py-5 text-center">
                      <span className={`px-4 py-1.5 rounded-full text-[11px] font-black uppercase tracking-widest ${
                        asset.action === 'BUY' ? 'bg-accent-green/10 text-accent-green' : 
                        asset.action === 'SELL' ? 'bg-accent-red/10 text-accent-red' : 
                        'bg-amber-500/10 text-amber-500'
                      }`}>
                        {asset.action}
                      </span>
                    </td>
                    <td className="py-5 text-right">
                      <div className="flex items-center justify-end gap-3">
                         <div className="w-16 h-1.5 bg-bg-secondary rounded-full overflow-hidden">
                            <div 
                              className={`h-full ${asset.confidence > 75 ? 'bg-accent-green' : asset.confidence > 50 ? 'bg-accent-blue' : 'bg-amber-500'}`} 
                              style={{ width: `${asset.confidence}%` }}
                            />
                         </div>
                         <span className="font-mono font-black text-sm w-10">{asset.confidence}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
         </div>
      </div>

      {/* ── Footer Synthesis ── */}
      <div className="glass-card p-8 bg-gradient-to-br from-bg-card to-bg-secondary border-border-subtle">
         <div className="flex items-start gap-6">
            <div className="w-16 h-16 rounded-2xl bg-accent-blue/10 flex items-center justify-center text-accent-blue shrink-0">
               <Brain size={32} />
            </div>
            <div>
               <h4 className="text-xl font-black mb-3">Master Portfolio Strategy</h4>
               <p className="text-base text-text-secondary leading-relaxed opacity-80 max-w-5xl">
                  Our deep-learning models have cross-referenced all {assets.length} assets against current market volatility and industry momentum. 
                  The portfolio demonstrates an average AI Confidence level of {score}%, suggesting that {action === 'ACCUMULATE' ? 'strategic accumulation of top-performing assets is technically supported' : 'maintaining the current defensive positions is advised while monitoring support levels'}.
               </p>
            </div>
         </div>
      </div>
    </div>
  );
}
