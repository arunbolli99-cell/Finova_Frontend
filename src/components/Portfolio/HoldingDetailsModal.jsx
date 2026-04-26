/**
 * src/components/Portfolio/HoldingDetailsModal.jsx
 * Expanded stock details including purchase date, performance, and allocation.
 */
import { X, Calendar, Wallet, TrendingUp, TrendingDown, Clock, ShieldCheck, PieChart } from 'lucide-react'

export default function HoldingDetailsModal({ holding, analysisResult, onClose }) {
  if (!holding) return null;

  const rh = analysisResult?.holdings?.find(
    ext => ext.symbol.split('.')[0].toUpperCase() === holding.symbol.split('.')[0].toUpperCase()
  );

  const purchaseDate = holding.purchase_date ? new Date(holding.purchase_date) : null;
  const daysHeld = purchaseDate ? Math.floor((new Date() - purchaseDate) / (1000 * 60 * 60 * 24)) : 'N/A';
  
  const investedValue = holding.quantity * holding.avg_buy_price;
  const currentPrice = rh?.current_price || holding.avg_buy_price;
  const currentValue = holding.quantity * currentPrice;
  const pnl = currentValue - investedValue;
  const pnlPct = investedValue ? (pnl / investedValue) * 100 : 0;
  
  const isProfit = pnl >= 0;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-bg-primary/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="glass-card w-full max-w-2xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200 border-border-bright translate-y-[-20px]">
        {/* Header */}
        <div className="px-6 py-5 border-b border-border-subtle bg-bg-secondary/30 flex justify-between items-center relative">
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-accent-blue/50 to-transparent"></div>
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-black font-mono tracking-tight text-text-primary m-0">{holding.symbol}</h2>
              <span className="text-[10px] uppercase font-bold tracking-widest bg-accent-blue/10 text-accent-blue px-2 py-0.5 rounded-full border border-accent-blue/20">
                {rh?.sector || 'Portfolio Asset'}
              </span>
            </div>
            <p className="text-text-muted text-xs font-medium mt-1 uppercase tracking-wider opacity-70">Holding Overview</p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-xl text-text-muted hover:bg-bg-secondary hover:text-text-primary transition-all ring-1 ring-border-subtle shadow-sm"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-8 space-y-8 max-h-[75vh] overflow-y-auto custom-scrollbar">
          {/* Summary Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <DetailItem 
              icon={Calendar} 
              label="Purchase Date" 
              value={purchaseDate ? purchaseDate.toLocaleDateString('en-IN', { dateStyle: 'medium' }) : 'Unknown'} 
              subValue={`${daysHeld} Days Held`}
              color="text-accent-blue"
            />
            <DetailItem 
              icon={Wallet} 
              label="Invested" 
              value={`₹${investedValue.toLocaleString()}`} 
              subValue={`${holding.quantity} Units @ ₹${holding.avg_buy_price}`}
              color="text-text-primary"
            />
            <DetailItem 
              icon={isProfit ? TrendingUp : TrendingDown} 
              label="Overall P&L" 
              value={`${isProfit ? '+' : ''}${pnlPct.toFixed(2)}%`} 
              subValue={`${isProfit ? '+' : ''}₹${pnl.toLocaleString()}`}
              color={isProfit ? 'text-accent-green' : 'text-accent-red'}
            />
          </div>

          <div className="h-px bg-gradient-to-r from-transparent via-border-subtle to-transparent"></div>

          {/* Performance Deep Dive */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-5">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-text-muted mb-4 opacity-50">Market Status</h4>
              <div className="space-y-4">
                <MetricBar label="Average Buy Price" value={holding.avg_buy_price} total={currentPrice} color="bg-text-muted" />
                <MetricBar label="Current Market Price" value={currentPrice} total={currentPrice} color="bg-accent-blue" />
              </div>
            </div>

            <div className="space-y-5">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-text-muted mb-4 opacity-50">Asset Allocation</h4>
              <div className="flex items-center gap-6 bg-bg-secondary/20 p-5 rounded-2xl border border-border-subtle">
                <div className="p-3 rounded-full bg-accent-purple/10 border border-accent-purple/20">
                  <PieChart size={24} className="text-accent-purple" />
                </div>
                <div>
                  <div className="text-xl font-mono font-bold text-text-primary">
                    {rh ? `${analysisResult.sector_distribution[rh.sector] || 'N/A'}%` : '...'}
                  </div>
                  <div className="text-[10px] uppercase font-bold text-text-muted tracking-wider">Sector Concentration</div>
                </div>
              </div>
            </div>
          </div>

          {/* Actionable Advice / Status */}
          <div className="bg-bg-secondary/40 border border-border-subtle p-6 rounded-2xl flex items-start gap-4 shadow-inner">
            <div className="mt-1">
              <ShieldCheck size={20} className={isProfit ? "text-accent-green" : "text-amber-500"} />
            </div>
            <div>
              <h5 className="text-sm font-bold text-text-primary m-0">Holding Strategy</h5>
              <p className="text-xs text-text-muted leading-relaxed mt-2 italic">
                {isProfit 
                  ? "This asset is performing well above your entry price. Current profit margins suggest a 'Healthy' status. Review sector volatility before scaling up."
                  : "Currently trading below your average entry price. High-quality assets in this sector tend to recover over 6-12 month horizons. Check fundamentals for weakness."
                }
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-border-subtle bg-bg-secondary/30 flex justify-end gap-3">
          <button 
            onClick={onClose}
            className="btn-secondary text-sm px-6"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}

function DetailItem({ icon: Icon, label, value, subValue, color }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 text-text-muted">
        <Icon size={14} />
        <span className="text-[10px] font-bold uppercase tracking-wider">{label}</span>
      </div>
      <div className={`text-xl font-black font-mono tracking-tight ${color}`}>{value}</div>
      <div className="text-[10px] font-medium text-text-muted opacity-60 uppercase">{subValue}</div>
    </div>
  )
}

function MetricBar({ label, value, total, color }) {
  const pct = Math.min(100, (value / total) * 100);
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-[10px] font-bold tracking-wider">
        <span className="text-text-muted uppercase">{label}</span>
        <span className="text-text-primary font-mono">₹{value.toLocaleString()}</span>
      </div>
      <div className="h-1.5 w-full bg-bg-secondary rounded-full overflow-hidden border border-border-subtle">
        <div className={`h-full ${color} transition-all duration-1000`} style={{ width: `${pct}%` }}></div>
      </div>
    </div>
  )
}
