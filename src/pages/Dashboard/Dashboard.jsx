import React, { useEffect } from 'react';
import './Dashboard.css';
import IndicesOverview from '../../components/Dashboard/IndicesOverview';
import PortfolioSummaryCards from '../../components/Dashboard/PortfolioSummaryCards';
import TrendingStocks from '../../components/Dashboard/TrendingStocks';
import { usePortfolio, useHoldings } from '../../hooks/useStock';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const navigate = useNavigate();
  const holdings = useHoldings();
  const portAnalysis = usePortfolio(holdings.data);

  const handleSelectStock = (symbol) => {
    navigate(`/stock/${symbol}`);
  };

  return (
    <section className="fade-in space-y-8">
      <IndicesOverview />
      <div className="py-2">
        <PortfolioSummaryCards summary={portAnalysis.data?.data?.summary} />
      </div>
      <TrendingStocks onSelectStock={handleSelectStock} />
    </section>
  );
}
