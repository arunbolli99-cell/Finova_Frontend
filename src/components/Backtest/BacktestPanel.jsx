/**
 * src/components/Backtest/BacktestPanel.jsx
 * Strategy backtesting UI with equity curve chart
 */
import { useState } from 'react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, ResponsiveContainer } from 'recharts'
import { useBacktest } from '../../hooks/useStock'
import LoadingSpinner from '../common/LoadingSpinner'
import ErrorCard from '../common/ErrorCard'
import { Play, TrendingUp, TrendingDown } from 'lucide-react'

export default function BacktestPanel({ symbol }) {
  const [investment, setInvestment] = useState(10000)
  const [period, setPeriod] = useState('2y')
  const [shortWin, setShortWin] = useState(20)
  const [longWin, setLongWin] = useState(50)

  const { mutate, data, isPending, error } = useBacktest()

  const run = () => {
    mutate({
      symbol,
      initial_investment: Number(investment),
      period,
      short_window: Number(shortWin),
      long_window: Number(longWin),
    })
  }

  const result = data?.data

  return (
    <div>
      {/* Config form */}
      <div className="glass-card p-6 mb-6">
        <h4 className="m-0 mb-5 font-bold text-lg text-text-primary border-b border-border-subtle pb-3">
          MA Crossover Strategy
        </h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Initial Investment (₹)', value: investment, set: setInvestment, id: 'bt-investment' },
            { label: 'Short MA (days)', value: shortWin, set: setShortWin, id: 'bt-short' },
            { label: 'Long MA (days)', value: longWin, set: setLongWin, id: 'bt-long' },
          ].map(({ label, value, set, id }) => (
            <div key={id}>
              <label className="block text-xs font-semibold text-text-muted mb-1.5 uppercase tracking-wide">{label}</label>
              <input
                id={id}
                type="number"
                value={value}
                onChange={(e) => set(e.target.value)}
                className="w-full bg-bg-secondary border border-border-subtle text-text-primary rounded-xl px-3.5 py-2.5 text-sm font-medium outline-none focus:border-accent-blue focus:shadow-[var(--glow-blue)] transition-all"
              />
            </div>
          ))}
          <div>
            <label className="block text-xs font-semibold text-text-muted mb-1.5 uppercase tracking-wide">Period</label>
            <select
              id="bt-period"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="w-full bg-bg-secondary border border-border-subtle text-text-primary rounded-xl px-3.5 py-2.5 text-sm font-medium outline-none focus:border-accent-blue focus:shadow-[var(--glow-blue)] transition-all appearance-none"
            >
              {['6mo', '1y', '2y', '5y'].map((p) => <option key={p} value={p}>{p.toUpperCase()}</option>)}
            </select>
          </div>
        </div>
        <button 
          className="btn-primary w-full sm:w-auto" 
          onClick={run} 
          disabled={isPending || !symbol} 
          id="run-backtest-btn"
        >
          <Play size={18} fill="currentColor" opacity={isPending ? 0.5 : 1} /> 
          {isPending ? 'Simulation Running...' : 'Run Backtest'}
        </button>
      </div>

      {isPending && <LoadingSpinner text="Running backtest simulation..." />}
      {error && <ErrorCard message={error.message} />}

      {/* Results */}
      {result && (
        <div className="fade-in space-y-6">
          {/* KPI row */}
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
            {[
              { label: 'Initial', value: `₹${result.initial_investment?.toLocaleString()}`, colorClass: 'text-text-primary' },
              { label: 'Final Value', value: `₹${result.final_value?.toLocaleString()}`, colorClass: result.total_return_pct >= 0 ? 'text-accent-green' : 'text-accent-red' },
              { label: 'Total Return', value: `${result.total_return_pct > 0 ? '+' : ''}${result.total_return_pct?.toFixed(2)}%`, colorClass: result.total_return_pct >= 0 ? 'text-accent-green' : 'text-accent-red' },
              { label: 'Max Drawdown', value: `${result.max_drawdown_pct?.toFixed(2)}%`, colorClass: 'text-accent-red' },
              { label: 'Win Rate', value: `${result.win_rate_pct?.toFixed(1)}%`, colorClass: 'text-amber-500' },
              { label: 'Trades', value: result.total_trades, colorClass: 'text-text-primary' },
            ].map(({ label, value, colorClass }) => (
              <div key={label} className="metric-card p-4 transition-all">
                <div className="text-[11px] font-bold text-text-muted uppercase tracking-widest mb-1.5">{label}</div>
                <div className={`font-mono text-xl font-extrabold ${colorClass}`}>{value}</div>
              </div>
            ))}
          </div>

          {/* Equity curve */}
          <div className="glass-card p-6">
            <h4 className="m-0 mb-5 text-[15px] font-bold tracking-wide border-b border-border-subtle pb-3">Portfolio Equity Curve</h4>
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={result.equity_curve} margin={{ right: 20, left: 0 }}>
                  <defs>
                    <linearGradient id="equityGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22c55e" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#22c55e" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" tickFormatter={(v) => v?.slice(0,7)} tickLine={false} axisLine={false} dy={8} />
                  <YAxis tickLine={false} axisLine={false} tickFormatter={(v) => `₹${(v/1000).toFixed(0)}K`} width={55} dx={-8}/>
                  <Tooltip 
                    formatter={(v) => [`₹${v.toLocaleString()}`, 'Value']} 
                    contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-bright)', borderRadius: '12px', fontSize: '13px' }} 
                  />
                  <ReferenceLine y={result.initial_investment} stroke="var(--text-muted)" strokeDasharray="4 2" opacity={0.5} />
                  <Area type="monotone" dataKey="value" stroke="#22c55e" strokeWidth={2.5} fill="url(#equityGrad)" dot={false} activeDot={{ r: 6, stroke: '#16a34a', strokeWidth: 2 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recent trades */}
          {result.trades?.length > 0 && (
            <div className="glass-card overflow-hidden">
              <div className="p-5 border-b border-border-subtle bg-bg-secondary/30">
                <h4 className="m-0 text-[15px] font-bold tracking-wide">Recent Trades</h4>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-bg-secondary text-text-muted text-[11px] uppercase font-bold tracking-wider">
                    <tr>
                      <th className="px-5 py-3">Date</th>
                      <th className="px-5 py-3">Action</th>
                      <th className="px-5 py-3">Price</th>
                      <th className="px-5 py-3">Shares</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-subtle">
                    {result.trades.map((t, i) => (
                      <tr key={i} className="hover:bg-bg-secondary/50 transition-colors">
                        <td className="px-5 py-3 text-text-secondary font-medium">{t.date}</td>
                        <td className="px-5 py-3">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md font-bold text-xs ${
                            t.action === 'BUY' ? 'bg-accent-green/10 text-accent-green' : 'bg-accent-red/10 text-accent-red'
                          }`}>
                            {t.action === 'BUY' ? <TrendingUp size={14}/> : <TrendingDown size={14}/>}
                            {t.action}
                          </span>
                        </td>
                        <td className="px-5 py-3 font-mono font-bold text-text-primary">₹{t.price}</td>
                        <td className="px-5 py-3 font-mono font-medium text-text-secondary">{t.shares}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
