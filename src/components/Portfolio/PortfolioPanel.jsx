/**
 * src/components/Portfolio/PortfolioPanel.jsx
 * Portfolio analysis with P&L, sector distribution, warnings
 * FIXED: Enhanced Skeleton visibility and integrated useHoldings hook for proper loading detection.
 */
import { useState, useEffect } from 'react'
import { 
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend, 
  BarChart, Bar, CartesianGrid, XAxis, YAxis, AreaChart, Area 
} from 'recharts'
import { usePortfolio, useHoldings } from '../../hooks/useStock'
import { useAuth } from '../../context/AuthContext'
import { addHolding, removeHolding, fetchQuote } from '../../services/api'
import ErrorCard from '../common/ErrorCard'
import HoldingAnalysisModal from './HoldingAnalysisModal'
import HoldingDetailsModal from './HoldingDetailsModal'
import { 
  Plus, Trash2, Activity, X, 
  Wallet, DollarSign, ArrowUpRight, PieChart as PieIcon, LineChart, Shield, Zap, TrendingUp, Target, Layers, AlertTriangle, Loader2, Pencil, Check
} from 'lucide-react'


const PIE_COLORS = ['#3b82f6','#22c55e','#f59e0b','#8b5cf6','#ef4444','#06b6d4','#ec4899']

const PortfolioSkeleton = () => (
  <div className="space-y-8 animate-pulse">
    {/* KPI Skeletons - More visible background */}
    <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="h-32 bg-bg-secondary/60 rounded-3xl border border-border-subtle flex flex-col p-6 space-y-3">
          <div className="h-2 w-12 bg-text-muted/20 rounded" />
          <div className="h-6 w-24 bg-text-muted/10 rounded" />
        </div>
      ))}
    </div>
    
    {/* Graph Skeleton - Large and centered */}
    <div className="h-[400px] bg-bg-secondary/40 rounded-[2.5rem] border border-border-subtle flex flex-col p-8">
       <div className="flex justify-between mb-8">
          <div className="h-4 w-48 bg-text-muted/10 rounded" />
          <div className="h-4 w-20 bg-text-muted/10 rounded" />
       </div>
       <div className="flex-1 w-full bg-bg-secondary/20 rounded-2xl relative overflow-hidden">
          {/* Simulated wave */}
          <div className="absolute inset-0 opacity-10 bg-gradient-to-t from-transparent via-accent-blue/10 to-transparent" />
       </div>
    </div>

    {/* Half-size Skeletons */}
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div className="h-[300px] bg-bg-secondary/40 rounded-[2.5rem] border border-border-subtle p-8 space-y-6">
         <div className="h-4 w-32 bg-text-muted/10 rounded" />
         <div className="grid grid-cols-2 gap-4">
            <div className="h-16 bg-bg-secondary/30 rounded-xl" />
            <div className="h-16 bg-bg-secondary/30 rounded-xl" />
            <div className="h-16 bg-bg-secondary/30 rounded-xl" />
            <div className="h-16 bg-bg-secondary/30 rounded-xl" />
         </div>
      </div>
      <div className="h-[300px] bg-bg-secondary/40 rounded-[2.5rem] border border-border-subtle flex items-center justify-center">
         <div className="w-32 h-32 rounded-full border-[16px] border-bg-secondary/40" />
      </div>
    </div>

    {/* Table Skeleton */}
    <div className="rounded-[2.5rem] border border-border-subtle overflow-hidden">
       <div className="h-16 bg-bg-secondary/60 w-full" />
       <div className="p-4 space-y-4">
          {[1, 2, 3, 4, 5].map(i => (
             <div key={i} className="h-12 bg-bg-secondary/30 rounded-xl w-full" />
          ))}
       </div>
    </div>
  </div>
);

export default function PortfolioPanel() {
  const { user } = useAuth()
  const holdingsQuery = useHoldings()
  const [holdings, setHoldings] = useState([])
  const analysisQuery = usePortfolio(holdings)
  
  const [newRow, setNewRow] = useState({ symbol: '', quantity: '', avg_buy_price: '', purchase_date: new Date().toISOString().split('T')[0] })
  const [livePrices, setLivePrices] = useState({})
  const [isAdding, setIsAdding] = useState(false)
  const [isFetchingPrice, setIsFetchingPrice] = useState(false)
  const [analyzingSymbol, setAnalyzingSymbol] = useState(null)
  const [selectedHolding, setSelectedHolding] = useState(null)
  
  // Edit state
  const [editingIndex, setEditingIndex] = useState(null)
  const [editRowData, setEditRowData] = useState({ quantity: '', avg_buy_price: '' })

  // Sync internal state with hook data or guest storage
  useEffect(() => {
    if (user && holdingsQuery.data) {
      setHoldings(holdingsQuery.data)
    } else if (!user) {
      try {
        const saved = localStorage.getItem('finova_guest_holdings')
        if (saved) {
          setHoldings(JSON.parse(saved))
        }
      } catch (e) {
        console.error("Could not load guest holdings", e)
      }
    }
  }, [holdingsQuery.data, user])

  useEffect(() => {
    let stale = false;
    holdings.forEach(async (h) => {
      if (!livePrices[h.symbol]) {
        try {
          const res = await fetchQuote(h.symbol)
          if (res?.data?.price && !stale) {
            setLivePrices(prev => ({ ...prev, [h.symbol]: res.data.price }))
          }
        } catch (e) {
          console.warn("Could not background fetch quote for", h.symbol)
        }
      }
    });
    return () => { stale = true; }
  }, [holdings, livePrices])

  const addRow = async () => {
    if (!newRow.symbol) return
    const newH = { ...newRow, quantity: Number(newRow.quantity) || 1, avg_buy_price: Number(newRow.avg_buy_price) || 0 }
    
    try {
      if (user) {
        await holdingsQuery.add.mutateAsync(newH)
      } else {
        const updated = [...holdings, newH]
        setHoldings(updated)
        localStorage.setItem('finova_guest_holdings', JSON.stringify(updated))
      }
      setNewRow({ symbol: '', quantity: '', avg_buy_price: '', purchase_date: new Date().toISOString().split('T')[0] })
      setIsAdding(false)
    } catch (err) {
      alert(err.message || "Failed to add stock. Please check the symbol.")
    }
  }

  const removeRow = async (i) => {
    const symbol = holdings[i].symbol
    try {
      if (user) {
        await holdingsQuery.remove.mutateAsync(symbol)
      } else {
        const updated = holdings.filter((_, idx) => idx !== i)
        setHoldings(updated)
        localStorage.setItem('finova_guest_holdings', JSON.stringify(updated))
      }
    } catch (err) {
      alert(err.message || "Failed to remove stock.")
    }
  }
  
  const startEdit = (i, h, e) => {
    e.stopPropagation()
    setEditingIndex(i)
    setEditRowData({ quantity: h.quantity, avg_buy_price: h.avg_buy_price })
  }

  const saveEdit = async (i, e) => {
    e.stopPropagation()
    const symbol = holdings[i].symbol
    const newQty = Number(editRowData.quantity)
    const newPrice = Number(editRowData.avg_buy_price)
    
    try {
      if (user) {
        await holdingsQuery.add.mutateAsync({
          symbol,
          quantity: newQty,
          avg_buy_price: newPrice,
          purchase_date: holdings[i].purchase_date || new Date().toISOString().split('T')[0]
        })
      } else {
        const updated = [...holdings]
        updated[i] = { ...updated[i], quantity: newQty, avg_buy_price: newPrice }
        setHoldings(updated)
        localStorage.setItem('finova_guest_holdings', JSON.stringify(updated))
      }
      setEditingIndex(null)
    } catch (err) {
      alert(err.message || "Failed to update stock.")
    }
  }

  const handleSymbolBlur = async (e) => {
    const symbol = e.target.value.toUpperCase();
    if (!symbol) return;
    
    setIsFetchingPrice(true);
    try {
      const quoteRes = await fetchQuote(symbol);
      if (quoteRes?.data?.price) {
        setNewRow(prev => ({ ...prev, avg_buy_price: quoteRes.data.price, symbol }));
      }
    } catch (err) {
      console.warn("Could not auto-fetch price for", symbol);
    } finally {
      setIsFetchingPrice(false);
    }
  }

  const analyse = () => analysisQuery.refetch()

  const result = analysisQuery.data?.data
  const sectorData = result
    ? Object.entries(result.sector_distribution).map(([name, value]) => ({ name, value }))
    : []

  const isAnyLoading = holdingsQuery.isLoading || analysisQuery.isLoading;

  if (isAnyLoading) return <PortfolioSkeleton />;
  
  if (analysisQuery.error || holdingsQuery.error) {
    const isAuthError = (analysisQuery.error || holdingsQuery.error)?.status === 401;
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center">
        <ErrorCard message={(analysisQuery.error || holdingsQuery.error)?.message} />
        {isAuthError && (
          <div className="mt-4 p-6 glass-card border-accent-blue/20 bg-accent-blue/5 max-w-md">
            <h4 className="text-lg font-bold text-text-primary mb-2">Access Restricted</h4>
            <p className="text-sm text-text-muted mb-6">You need to be signed in to view and manage your portfolio. Your data is synced across all your devices.</p>
            <button 
              className="btn-primary w-full"
              onClick={() => document.querySelector('[data-auth-trigger]')?.click()}
            >
              Sign In to Finova
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {result && holdings.length >= 0 ? (
        <div className="fade-in space-y-6">
          {holdings.length === 0 ? (
             <div className="glass-card p-20 flex flex-col items-center text-center opacity-60">
                <Wallet size={48} className="mb-4 text-accent-blue" />
                <h4 className="text-xl font-bold mb-2">No Holdings Found</h4>
                <p className="max-w-xs text-sm text-text-muted mb-8">Start building your wealth by adding your first stock investment to this portfolio.</p>
                <button 
                  className="btn-primary flex items-center gap-2"
                  onClick={() => setIsAdding(true)}
                >
                  <Plus size={18} /> Add Your First Stock
                </button>
             </div>
          ) : (
            <>
              {/* Summary KPIs */}
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                {[
                  { label: 'Invested', value: `₹${result.summary.total_invested?.toLocaleString()}`, icon: Wallet },
                  { label: 'Current Value', value: `₹${result.summary.total_current_value?.toLocaleString()}`, icon: Activity, colorClass: result.summary.total_pnl >= 0 ? 'text-accent-green' : 'text-accent-red' },
                  { label: 'Total P&L', value: `${result.summary.total_pnl >= 0 ? '+' : ''}₹${result.summary.total_pnl?.toLocaleString()}`, icon: DollarSign, colorClass: result.summary.total_pnl >= 0 ? 'text-accent-green' : 'text-accent-red' },
                  { label: 'Return %', value: `${result.summary.total_pnl_pct >= 0 ? '+' : ''}${result.summary.total_pnl_pct?.toFixed(2)}%`, icon: ArrowUpRight, colorClass: result.summary.total_pnl_pct >= 0 ? 'text-accent-green' : 'text-accent-red' },
                  { label: 'Diversification', value: `${result.summary.diversification_score}%`, icon: PieIcon, colorClass: result.summary.diversification_score >= 70 ? 'text-accent-green' : result.summary.diversification_score >= 40 ? 'text-amber-500' : 'text-accent-red' },
                ].map(({ label, value, colorClass, icon: Icon }) => (
                  <div key={label} className="metric-card bg-bg-secondary/40 hover:bg-bg-secondary/60 p-5 group">
                    <div className="flex justify-between items-start mb-2">
                      <div className="text-[10px] font-bold text-text-muted uppercase tracking-widest">{label}</div>
                      <Icon size={14} className="text-text-muted group-hover:text-accent-blue transition-colors" />
                    </div>
                    <div className={`font-mono text-2xl font-extrabold tracking-tight ${colorClass || 'text-text-primary'}`}>{value}</div>
                  </div>
                ))}
              </div>

              {/* Warnings */}
              {result.warnings?.length > 0 && (
                <div className="space-y-3">
                  {result.warnings.map((w, i) => (
                    <div key={i} className="flex items-center gap-3 px-4 py-3 bg-amber-500/10 border border-amber-500/20 rounded-xl">
                      <AlertTriangle size={18} className="text-amber-500" />
                      <span className="text-sm font-medium text-amber-500">{w.replace('⚠️ ', '')}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Portfolio Graph */}
              <div className="glass-card p-0 overflow-hidden transition-all">
                <div className="px-6 py-4 border-b border-border-subtle bg-bg-secondary/20 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <LineChart size={18} className="text-accent-blue" />
                    <h4 className="m-0 font-bold text-sm tracking-wide">Historical Growth (Equity Curve)</h4>
                  </div>
                  <div className="text-[10px] font-bold text-text-muted uppercase bg-bg-card px-2 py-1 rounded border border-border-subtle">Aggregated • 30D</div>
                </div>
                <div className="p-6 pt-2">
                  <div className="h-[300px] w-full flex items-center justify-center relative">
                    {(result.total_history && result.total_history.length > 0) ? (
                      <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                        <AreaChart data={result.total_history} margin={{ top: 20, right: 30, left: 10, bottom: 5 }}>
                          <defs>
                            <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="var(--accent-blue)" stopOpacity={0.3}/>
                              <stop offset="95%" stopColor="var(--accent-blue)" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" opacity={0.05} vertical={false} />
                          <XAxis 
                            dataKey="date" 
                            tickLine={false} 
                            axisLine={false} 
                            dy={10} 
                            tick={{ fontSize: 11, fill: 'var(--text-muted)' }} 
                            tickFormatter={(d) => {
                              const date = new Date(d);
                              return isNaN(date) ? d : date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
                            }}
                          />
                          <YAxis 
                            tickLine={false} 
                            axisLine={false} 
                            dx={-10} 
                            tick={{ fontSize: 11, fill: 'var(--text-muted)' }} 
                            tickFormatter={(val) => `₹${(val / 1000).toFixed(0)}k`} 
                          />
                          <Tooltip 
                            contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-bright)', borderRadius: '12px' }}
                            formatter={(val) => [`₹${val?.toLocaleString()}`, 'Portfolio Value']}
                            labelFormatter={(label) => {
                              const date = new Date(label);
                              return isNaN(date) ? label : date.toLocaleDateString('en-IN', { dateStyle: 'medium' });
                            }}
                          />
                          <Area 
                            type="monotone" 
                            dataKey="value" 
                            stroke="var(--accent-blue)" 
                            strokeWidth={3} 
                            fillOpacity={1} 
                            fill="url(#colorValue)" 
                            animationDuration={1500}
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="text-center text-text-muted p-6">
                        <LineChart size={40} className="mx-auto mb-3 opacity-20" />
                        <p className="text-sm font-medium">Historical growth data is pending sync.</p>
                        <button onClick={analyse} className="mt-4 text-[10px] uppercase tracking-widest font-bold text-accent-blue hover:underline bg-accent-blue/5 px-3 py-1.5 rounded-full border border-accent-blue/10">
                          Manually Sync Now
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Intelligence */}
                <div className="glass-card p-0 overflow-hidden border-border-subtle">
                  <div className="px-6 py-4 border-b border-border-subtle bg-bg-secondary/20 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                       <Shield size={18} className="text-accent-blue" />
                       <h4 className="m-0 font-bold text-sm tracking-wide">Strategic Intelligence</h4>
                    </div>
                  </div>
                  <div className="p-6 grid grid-cols-2 gap-x-8 gap-y-10">
                    <IntelligenceItem icon={Zap} label="Market Correlation (Beta)" value={`${result.summary.risk_profile?.beta || '1.0'}x`} desc="Market sensitivity" color="text-accent-blue" />
                    <IntelligenceItem icon={TrendingUp} label="Volatility Rating" value={result.summary.risk_profile?.volatility || "Moderate"} desc="Annualized StdDev" color="text-amber-500" />
                    <IntelligenceItem icon={Target} label="Winning Probability" value={`${result.summary.win_ratio || '0'}%`} desc="Positive Ratio" color="text-accent-green" />
                    <IntelligenceItem icon={PieIcon} label="Asset Concentration" value={`${result.summary.top_asset_concentration?.weight || '0'}%`} desc={`Largest: ${result.summary.top_asset_concentration?.symbol || 'N/A'}`} color="text-text-primary" />
                  </div>
                </div>

                {/* Sector Allocation */}
                <div className="glass-card p-0 overflow-hidden border-border-subtle">
                  <div className="px-6 py-4 border-b border-border-subtle bg-bg-secondary/20 flex items-center gap-2">
                    <PieIcon size={18} className="text-accent-purple" />
                    <h4 className="m-0 font-bold text-sm tracking-wide">Sector Allocation</h4>
                  </div>
                  <div className="p-6 h-[320px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie 
                          data={sectorData} 
                          cx="50%" 
                          cy="42%" 
                          innerRadius={60} 
                          outerRadius={85} 
                          dataKey="value" 
                          stroke="none"
                          paddingAngle={4}
                        >
                          {sectorData.map((_, i) => (
                            <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} cornerRadius={6} />
                          ))}
                        </Pie>
                        <Tooltip 
                          contentStyle={{ 
                            background: 'var(--bg-card)', 
                            border: '1px solid var(--border-bright)', 
                            borderRadius: '12px',
                            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.4)' 
                          }} 
                        />
                        <Legend 
                          verticalAlign="bottom" 
                          iconType="circle"
                          wrapperStyle={{ paddingTop: '20px', fontSize: '11px', fontWeight: 'bold' }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      ) : null}

      {/* Holdings table - Always show if not loading */}
      <div className="glass-card overflow-hidden">
        <div className="p-5 border-b border-border-subtle bg-bg-secondary/30 flex justify-between items-center">
          <h4 className="m-0 font-bold text-[15px] tracking-wide">Portfolio Assets</h4>
          {!isAdding && (
            <button className="btn-secondary text-xs px-3 py-1.5 flex items-center gap-1.5" onClick={() => setIsAdding(true)}>
              <Plus size={14} /> Add Stock
            </button>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead className="bg-bg-secondary text-text-muted text-[11px] uppercase font-bold tracking-wider">
              <tr>
                <th className="px-5 py-3">Symbol</th>
                <th className="px-5 py-3">Sector</th>
                <th className="px-5 py-3 text-center">Qty</th>
                <th className="px-5 py-3">Buy Price</th>
                <th className="px-5 py-3">Market Price</th>
                <th className="px-5 py-3 text-center">Total P&L</th>
                <th className="px-5 py-3">Current Value</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {holdings.map((h, i) => {
                const currentPrice = livePrices[h.symbol] || h.avg_buy_price;
                const currentValue = h.quantity * currentPrice;
                const pnl = (currentPrice - h.avg_buy_price) * h.quantity;
                const pnlPct = h.avg_buy_price ? ((currentPrice - h.avg_buy_price) / h.avg_buy_price) * 100 : 0;
                const isProfit = pnl >= 0;

                if (editingIndex === i) {
                  return (
                    <tr key={i} className="bg-bg-secondary/20">
                      <td className="px-5 py-3.5 font-mono font-bold text-text-primary">{h.symbol}</td>
                      <td className="px-5 py-3.5"><span className="text-xs font-medium text-text-muted bg-bg-secondary px-2 py-1 rounded-md border border-border-subtle">
                        {result?.holdings?.find(rh => rh.symbol.split('.')[0].toUpperCase() === h.symbol.split('.')[0].toUpperCase())?.sector || 'Unknown'}
                      </span></td>
                      <td className="px-5 py-3.5 text-center">
                        <input type="number" className="bg-bg-card border border-border-subtle rounded-lg px-2 py-1 w-20 text-center" value={editRowData.quantity} onChange={e => setEditRowData({...editRowData, quantity: e.target.value})} />
                      </td>
                      <td className="px-5 py-3.5">
                        <input type="number" className="bg-bg-card border border-border-subtle rounded-lg px-2 py-1 w-24" value={editRowData.avg_buy_price} onChange={e => setEditRowData({...editRowData, avg_buy_price: e.target.value})} />
                      </td>
                      <td className="px-5 py-3.5 font-mono font-bold text-accent-blue">₹{currentPrice.toLocaleString()}</td>
                      <td colSpan={2} className="px-5 py-3.5"></td>
                      <td className="px-5 py-3.5 text-right flex justify-end gap-1">
                        <button onClick={(e) => saveEdit(i, e)} className="p-1.5 rounded-lg text-accent-green hover:bg-accent-green/10">
                          <Check size={16} />
                        </button>
                        <button onClick={(e) => { e.stopPropagation(); setEditingIndex(null) }} className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-bg-secondary">
                          <X size={16} />
                        </button>
                      </td>
                    </tr>
                  )
                }

                return (
                  <tr key={i} className="hover:bg-bg-secondary/50 transition-colors cursor-pointer group" onClick={() => setSelectedHolding(h)}>
                    <td className="px-5 py-3.5 font-mono font-bold text-text-primary group-hover:text-accent-blue transition-colors">{h.symbol}</td>
                    <td className="px-5 py-3.5"><span className="text-xs font-medium text-text-muted bg-bg-secondary px-2 py-1 rounded-md border border-border-subtle">
                      {result?.holdings?.find(rh => {
                        const s1 = rh.symbol.split('.')[0].toUpperCase();
                        const s2 = h.symbol.split('.')[0].toUpperCase();
                        return s1 === s2;
                      })?.sector || 'Unknown'}
                    </span></td>
                    <td className="px-5 py-3.5 font-mono font-medium text-text-secondary text-center">{h.quantity}</td>
                    <td className="px-5 py-3.5 font-mono font-medium text-text-secondary">₹{h.avg_buy_price.toLocaleString()}</td>
                    <td className="px-5 py-3.5 font-mono font-bold text-accent-blue">₹{currentPrice.toLocaleString()}</td>
                    <td className="px-5 py-3.5 text-center">
                      <div className={`font-mono text-sm font-black tracking-tight ${isProfit ? 'text-accent-green' : 'text-accent-red'}`}>
                        {isProfit ? '+' : ''}₹{Math.abs(pnl).toLocaleString(undefined, {maximumFractionDigits: 0})} ({isProfit ? '+' : ''}{pnlPct.toFixed(2)}%)
                      </div>
                    </td>
                    <td className="px-5 py-3.5 font-mono font-black text-text-primary">₹{currentValue.toLocaleString()}</td>
                    <td className="px-5 py-3.5 text-right flex justify-end gap-1" onClick={e => e.stopPropagation()}>
                      <button onClick={(e) => startEdit(i, h, e)} className="p-1.5 rounded-lg text-text-muted hover:bg-accent-blue/10 hover:text-accent-blue">
                        <Pencil size={16} />
                      </button>
                      <button onClick={() => removeRow(i)} className="p-1.5 rounded-lg text-text-muted hover:bg-accent-red/10 hover:text-accent-red">
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                );
              })}
              {isAdding && (
                 <tr className="bg-bg-secondary/10">
                    <td colSpan={8} className="p-4">
                       <div className="flex gap-4 items-center">
                          <div className="relative flex-1">
                            <input 
                              placeholder="Symbol (e.g. RELIANCE)" 
                              className="bg-bg-card border border-border-subtle rounded-lg px-3 py-2 w-full pr-10" 
                              value={newRow.symbol} 
                              onChange={e => setNewRow({...newRow, symbol: e.target.value.toUpperCase()})}
                              onBlur={handleSymbolBlur}
                            />
                            {isFetchingPrice && (
                              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                <Loader2 size={16} className="animate-spin text-accent-blue" />
                              </div>
                            )}
                          </div>
                          <input placeholder="Qty" type="number" className="bg-bg-card border border-border-subtle rounded-lg px-3 py-2 w-24" value={newRow.quantity} onChange={e => setNewRow({...newRow, quantity: e.target.value})} />
                          <div className="relative w-32">
                            <input 
                              placeholder="Price" 
                              type="number" 
                              className={`bg-bg-card border border-border-subtle rounded-lg px-3 py-2 w-full ${isFetchingPrice ? 'opacity-50' : ''}`} 
                              value={newRow.avg_buy_price} 
                              onChange={e => setNewRow({...newRow, avg_buy_price: e.target.value})} 
                            />
                          </div>
                          <button onClick={addRow} className="btn-primary px-4 h-[42px]"><Plus size={18} /></button>
                          <button onClick={() => setIsAdding(false)} className="px-4 text-text-muted hover:text-text-primary"><X size={18} /></button>
                       </div>
                    </td>
                 </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {analyzingSymbol && <HoldingAnalysisModal symbol={analyzingSymbol} onClose={() => setAnalyzingSymbol(null)} />}
      {selectedHolding && <HoldingDetailsModal holding={selectedHolding} analysisResult={result} onClose={() => setSelectedHolding(null)} />}
    </div>
  )
}

function IntelligenceItem({ icon: Icon, label, value, desc, color }) {
  return (
    <div className="flex gap-4 group">
      <div className="p-3 rounded-2xl bg-bg-secondary/40 border border-border-subtle group-hover:bg-bg-secondary/80 transition-colors shadow-sm">
        <Icon size={20} className={color} />
      </div>
      <div className="space-y-1">
        <div className="text-[10px] font-bold text-text-muted uppercase tracking-widest">{label}</div>
        <div className={`text-xl font-black font-mono tracking-tighter ${color}`}>{value}</div>
        <div className="text-[10px] font-medium text-text-secondary opacity-60 leading-tight">{desc}</div>
      </div>
    </div>
  )
}


