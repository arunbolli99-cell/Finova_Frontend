import React from 'react'
import { TrendingUp, TrendingDown } from 'lucide-react'
import { useMultipleQuotes } from '../../hooks/useStock'

const INDICES = [
  { symbol: '^NSEI', name: 'Nifty 50' },
  { symbol: '^BSESN', name: 'Sensex' },
  { symbol: '^NSEBANK', name: 'Bank Nifty' },
  { symbol: '^CNXIT', name: 'Nifty IT' },
]

function IndexCard({ name, data, isLoading, isError }) {
  if (isLoading) {
    return (
      <div className="bg-bg-card border border-border-subtle rounded-xl p-4 animate-pulse h-24">
        <div className="h-4 bg-border-subtle rounded w-1/2 mb-2"></div>
        <div className="h-6 bg-border-subtle rounded w-3/4"></div>
      </div>
    )
  }

  if (isError || !data) {
    return (
      <div className="bg-bg-card border border-border-subtle rounded-xl p-4 flex flex-col justify-center h-24 opacity-50 text-text-muted text-sm">
        <span>{name}</span>
        <span className="text-xs">Unavailable</span>
      </div>
    )
  }

  const priceChange = data.price - data.open
  const priceChangePct = data.open ? ((priceChange / data.open) * 100) : 0
  const isUp = priceChange >= 0
  const fmt = (n) => n?.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) ?? '-'

  // Determine standard currency for indices - most of these are INR based but indices often don't have currency prefix in Indian market naturally. We can omit it or use ₹. Let's use formatting only
  
  return (
    <div className="metric-card p-4 flex flex-col justify-between h-28">
      <div className="text-[10px] font-black text-text-secondary uppercase tracking-[0.2em]">
        {name}
      </div>
      <div className="flex items-end justify-between mt-2">
        <span className="text-2xl font-black font-mono text-text-primary tracking-tight">
          {fmt(data.price)}
        </span>
        <div className={`flex items-center gap-1.5 text-[10px] font-black px-2 py-1 rounded-lg ${isUp ? 'bg-accent-green/10 text-accent-green' : 'bg-accent-red/10 text-accent-red'}`}>
          {isUp ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
          {Math.abs(priceChangePct).toFixed(2)}%
        </div>
      </div>
    </div>
  )
}

export default function IndicesOverview() {
  const symbols = INDICES.map(i => i.symbol)
  const queries = useMultipleQuotes(symbols)

  return (
    <div className="mb-8 p-1">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {INDICES.map((item, idx) => {
          const query = queries[idx]
          return (
            <IndexCard 
              key={item.symbol} 
              name={item.name} 
              data={query.data} 
              isLoading={query.isLoading} 
              isError={query.isError} 
            />
          )
        })}
      </div>
    </div>
  )
}
