import React from 'react';
import './StockDetail.css';
import { useParams, useNavigate } from 'react-router-dom';
import StockDetailPanel from '../../components/Dashboard/StockDetailPanel';

export default function StockDetail() {
  const { symbol } = useParams();
  const navigate = useNavigate();

  const handleBack = () => {
    navigate('/');
  };

  return (
    <StockDetailPanel 
      symbol={symbol} 
      onBack={handleBack}
    />
  );
}
