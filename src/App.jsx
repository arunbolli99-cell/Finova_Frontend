/**
 * src/App.jsx
 * ============
 * Main application entry point with routing.
 */

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Routes, Route } from 'react-router-dom'

import MainLayout from './layouts/MainLayout'
import Dashboard from './pages/Dashboard/Dashboard'
import Portfolio from './pages/Portfolio/Portfolio'
import Calculators from './pages/Calculators/Calculators'
import News from './pages/News/News'
import HistoryAnalysis from './pages/HistoryAnalysis/HistoryAnalysis'
import StockDetail from './pages/StockDetail/StockDetail'
import Profile from './pages/Profile/Profile'

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } },
})

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/portfolio" element={<Portfolio />} />
          <Route path="/calculators" element={<Calculators />} />
          <Route path="/news" element={<News />} />
          <Route path="/history" element={<HistoryAnalysis />} />
          <Route path="/stock/:symbol" element={<StockDetail />} />
          <Route path="/profile" element={<Profile />} />
        </Route>
      </Routes>
    </QueryClientProvider>
  )
}
