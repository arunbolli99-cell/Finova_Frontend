/**
 * src/components/Dashboard/TrendingStocks.jsx
 * Renamed to "Discover Stocks" with Infinite Scroll implementation.
 */
import React, { useMemo, useState, useEffect, useRef, useCallback } from 'react'
import { TrendingUp, TrendingDown, Zap, Loader2 } from 'lucide-react'
import { useMultipleQuotes } from '../../hooks/useStock'

const POPULAR_STOCKS = [
  // Nifty 50 + Next 50 (Approx 100 stocks for deep scrolling)
  'RELIANCE.NS', 'TCS.NS', 'HDFCBANK.NS', 'INFY.NS', 'ICICIBANK.NS',
  'SBIN.NS', 'BHARTIARTL.NS', 'ITC.NS', 'LT.NS', 'BAJFINANCE.NS',
  'HINDUNILVR.NS', 'MARUTI.NS', 'TATAMOTORS.NS', 'SUNPHARMA.NS', 'M&M.NS',
  'TITAN.NS', 'BAJAJFINSV.NS', 'NTPC.NS', 'ONGC.NS', 'TATASTEEL.NS',
  'POWERGRID.NS', 'BAJAJ-AUTO.NS', 'ASIANPAINT.NS', 'HCLTECH.NS', 'ADANIENT.NS',
  'ADANIPORTS.NS', 'WIPRO.NS', 'AXISBANK.NS', 'KOTAKBANK.NS', 'GRASIM.NS',
  'TECHM.NS', 'JSWSTEEL.NS', 'HINDALCO.NS', 'ULTRACEMCO.NS', 'NESTLEIND.NS',
  'COALINDIA.NS', 'INDUSINDBK.NS', 'CIPLA.NS', 'DRREDDY.NS', 'BRITANNIA.NS',
  'ADANIGREEN.NS', 'ADANIPOWER.NS', 'ATGL.NS', 'AMBUJACEM.NS', 'APOLLOHOSP.NS',
  'BEL.NS', 'BPCL.NS', 'CHOLAFIN.NS', 'DLF.NS', 'EICHERMOT.NS',
  'GAIL.NS', 'HAL.NS', 'HAVELLS.NS', 'HEROMOTOCO.NS', 'IRCTC.NS',
  'JINDALSTEL.NS', 'LTIM.NS', 'PIDILITIND.NS', 'PNB.NS', 'SHREECEM.NS',
  'SIEMENS.NS', 'TATACOMM.NS', 'TATACONSUM.NS', 'TVSMOTOR.NS', 'VEDL.NS',
  'ZOMATO.NS', 'NYKAA.NS', 'PAYTM.NS', 'DELHIVERY.NS', 'YESBANK.NS',
  'IDFCFIRSTB.NS', 'TATAELXSI.NS', 'HDFCLIFE.NS', 'SBICARD.NS', 'SBILIFE.NS',
  'LICI.NS', 'IOC.NS', 'GAIL.NS', 'CANBK.NS', 'UNIONBANK.NS',
  'BANKBARODA.NS', 'AUROPHARMA.NS', 'LUPIN.NS', 'BIOCON.NS', 'GLENMARK.NS',
  'TRENT.NS', 'MAXHEALTH.NS', 'POLYCAB.NS', 'KEI.NS', 'DIXON.NS'
]

function shuffle(array) {
  let currentIndex = array.length, randomIndex;
  while (currentIndex !== 0) {
    randomIndex = Math.floor(Math.random() * currentIndex);
    currentIndex--;
    [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
  }
  return array;
}

const BATCH_SIZE = 8;

export default function TrendingStocks({ onSelectStock }) {
  const [visibleCount, setVisibleCount] = useState(BATCH_SIZE)
  const [isRefreshing, setIsRefreshing] = useState(false)
  
  // Ref for the intersection observer sentinel
  const sentinelRef = useRef(null)

  const shuffledPool = useMemo(() => {
    return shuffle([...POPULAR_STOCKS])
  }, [])

  const symbolsToFetch = useMemo(() => {
    return shuffledPool.slice(0, visibleCount)
  }, [shuffledPool, visibleCount])

  const queries = useMultipleQuotes(symbolsToFetch)

  const loadedStocks = useMemo(() => {
    const rawData = queries
      .filter(q => q.data && !q.error)
      .map(q => q.data)
    
    // Simple sort: Gainers first
    rawData.sort((a, b) => {
      const aPct = a.open ? ((a.price - a.open) / a.open) : 0
      const bPct = b.open ? ((b.price - b.open) / b.open) : 0
      return bPct - aPct
    })
    
    return rawData
  }, [queries])

  // Infinite Scroll Observer implementation
  const handleObserver = useCallback((entries) => {
    const target = entries[0];
    if (target.isIntersecting && visibleCount < shuffledPool.length) {
      setIsRefreshing(true)
      // Small delay to simulate network loading and ensure smooth visual transition
      setTimeout(() => {
        setVisibleCount(prev => Math.min(prev + BATCH_SIZE, shuffledPool.length))
        setIsRefreshing(false)
      }, 400);
    }
  }, [visibleCount, shuffledPool.length]);

  useEffect(() => {
    const option = { root: null, rootMargin: "20px", threshold: 0.1 };
    const observer = new IntersectionObserver(handleObserver, option);
    if (sentinelRef.current) observer.observe(sentinelRef.current);
    
    return () => {
      if (sentinelRef.current) observer.unobserve(sentinelRef.current);
    }
  }, [handleObserver]);

  const fmt = (n) => n?.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) ?? '-'

  return (
    <div className="mt-8 mb-12 fade-in">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-sm font-bold text-text-muted uppercase tracking-[0.2em] flex items-center gap-2">
          <Zap size={16} className="text-accent-cyan animate-pulse" /> Discover Stocks
        </h3>
        <span className="text-[10px] font-bold text-text-muted bg-bg-secondary px-2 py-1 rounded border border-border-subtle">
          Showing {loadedStocks.length} of {shuffledPool.length}
        </span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 transition-all duration-500">
        {loadedStocks.length === 0 && queries.some(q => q.isLoading) ? (
          [...Array(BATCH_SIZE)].map((_, k) => (
            <div key={k} className="bg-bg-card/20 border border-border-subtle rounded-2xl p-4 animate-pulse h-24"></div>
          ))
        ) : (
          <>
            {loadedStocks.map((stock) => {
              const priceChange = stock.price - (stock.open || stock.price - stock.change);
              const priceChangePct = stock.change_percent ?? (stock.open ? ((priceChange / stock.open) * 100) : 0);
              const isUp = priceChangePct >= 0;
              
              return (
                <div 
                  key={stock.symbol}
                  onClick={() => onSelectStock(stock.symbol)}
                  className="bg-bg-card/40 border border-border-subtle hover:border-accent-blue/25 hover:bg-accent-blue/5 rounded-2xl p-5 transition-all cursor-pointer group shadow-sm flex flex-col justify-between h-24 relative overflow-hidden active:scale-95"
                >
                  {/* Subtle background glow on hover */}
                  <div className={`absolute top-0 right-0 w-16 h-16 rounded-full -mr-8 -mt-8 blur-2xl opacity-0 group-hover:opacity-20 transition-opacity ${isUp ? 'bg-accent-green' : 'bg-accent-red'}`} />
                  
                  <div className="flex justify-between items-start relative z-10">
                    <span className="font-black text-[13px] tracking-tight text-text-primary group-hover:text-accent-blue transition-colors">
                      {stock.symbol.split('.')[0]}
                    </span>
                    <span className="font-mono text-[11px] font-bold text-text-secondary">₹{fmt(stock.price)}</span>
                  </div>
                  
                  <div className={`flex items-center gap-1.5 text-[11px] font-black mt-auto relative z-10 ${isUp ? 'text-accent-green' : 'text-accent-red'}`}>
                    <div className={`p-1 rounded-md ${isUp ? 'bg-accent-green/10' : 'bg-accent-red/10'}`}>
                      {isUp ? <TrendingUp size={12}/> : <TrendingDown size={12}/>}
                    </div>
                    {isUp ? '+' : ''}{priceChangePct.toFixed(2)}%
                  </div>
                </div>
              )
            })}
          </>
        )}
      </div>

      {/* Intersection Observer Sentinel */}
      <div 
        ref={sentinelRef} 
        className="mt-8 flex justify-center items-center py-6"
      >
        {isRefreshing && visibleCount < shuffledPool.length && (
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="text-accent-blue animate-spin" size={24} />
            <span className="text-[10px] font-bold text-text-muted uppercase tracking-widest animate-pulse">Scanning Markets...</span>
          </div>
        )}
        {visibleCount >= shuffledPool.length && (
          <div className="text-[10px] font-bold text-text-muted uppercase tracking-[0.2em] border-t border-border-subtle w-full text-center pt-8 opacity-50">
            End of market discoveries • 100+ Stocks analyzed
          </div>
        )}
      </div>
    </div>
  )
}
