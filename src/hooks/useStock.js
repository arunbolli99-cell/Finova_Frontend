/**
 * src/hooks/useStock.js
 * ========================
 * React Query hooks for all stock data.
 * Auto-refetch interval = 60s for real-time simulation (Step 16).
 */

import { useQuery, useMutation, useQueries, useQueryClient } from '@tanstack/react-query'
import {
  fetchQuote, fetchHistory, fetchNews,
  runBacktest, analysePortfolio, fetchHistoryAnalysis,
  fetchHoldings, addHolding, removeHolding, fetchWatchlist, addWatchlistItem, removeWatchlistItem,
} from '../services/api'
import api from '../services/api'

const REFETCH_INTERVAL = 60_000  // 60 seconds

export const useQuote = (symbol) =>
  useQuery({
    queryKey: ['quote', symbol],
    queryFn: () => fetchQuote(symbol),
    enabled: !!symbol,
    refetchInterval: REFETCH_INTERVAL,
    staleTime: 30_000,
    select: (d) => d.data,
  })

export const useHistory = (symbol, period = '30d') =>
  useQuery({
    queryKey: ['history', symbol, period],
    queryFn: () => fetchHistory(symbol, period),
    enabled: !!symbol,
    staleTime: 600_000,   // 10 min — history is stable
    select: (d) => d.data,
  })

export const useNews = (symbol, company = '') =>
  useQuery({
    queryKey: ['news', symbol, company],
    queryFn: () => fetchNews(symbol, company),
    enabled: !!symbol,
    refetchInterval: 5 * 60_000,   // 5 min
    staleTime: 2 * 60_000,
    select: (d) => d.data, // This will return { articles: [], aggregate_sentiment: {} }
  })

export const useBacktest = () =>
  useMutation({ mutationFn: runBacktest })

export const usePortfolio = (holdings) =>
  useQuery({
    queryKey: ['portfolio', 'analysis', JSON.stringify(holdings?.map(h => ({ s: h.symbol, q: h.quantity, p: h.avg_buy_price })))],
    queryFn: () => analysePortfolio(holdings),
    enabled: !!holdings && holdings.length > 0,
    staleTime: 30_000,
  })

// Custom hook to fetch multiple quotes in parallel
export const useMultipleQuotes = (symbols) => {
  return useQueries({
    queries: symbols.map((symbol) => ({
      queryKey: ['quote', symbol],
      queryFn: () => fetchQuote(symbol),
      refetchInterval: REFETCH_INTERVAL,
      staleTime: 30_000,
      select: (d) => d.data ? { ...d.data, _symbol: symbol } : null,
    })),
  })
}

export const useWatchlist = () => {
  const queryClient = useQueryClient()
  const token = localStorage.getItem('finova_token')
  const query = useQuery({
    queryKey: ['watchlist'],
    queryFn: fetchWatchlist,
    enabled: !!token,
    staleTime: 60_000,
    select: (d) => d.watchlist || [],
  })

  const add = useMutation({
    mutationFn: addWatchlistItem,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['watchlist'] }),
  })

  const remove = useMutation({
    mutationFn: removeWatchlistItem,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['watchlist'] }),
  })

  return { ...query, add, remove }
}

export const useHoldings = () => {
  const queryClient = useQueryClient()
  const token = localStorage.getItem('finova_token')
  const query = useQuery({
    queryKey: ['portfolio', 'holdings'],
    queryFn: fetchHoldings,
    enabled: !!token,
    select: (d) => d.holdings || [],
  })

  const add = useMutation({
    mutationFn: (data) => addHolding(data.symbol, data.quantity, data.avg_buy_price, data.purchase_date),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['portfolio', 'holdings'] })
    },
  })

  const remove = useMutation({
    mutationFn: (symbol) => removeHolding(symbol),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['portfolio', 'holdings'] })
    },
  })

  return { ...query, add, remove }
}

export const useHistoryAnalysis = (symbol) => 
  useQuery({
    queryKey: ['history-analysis', symbol],
    queryFn: () => fetchHistoryAnalysis(symbol),
    enabled: !!symbol,
    staleTime: 24 * 60 * 60 * 1000, // 24 hours (history doesn't change much)
  })



