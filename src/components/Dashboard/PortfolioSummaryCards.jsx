/**
 * src/components/Dashboard/PortfolioSummaryCards.jsx
 * A reusable KPI row for the global portfolio summary.
 */
import React from 'react';
import { 
  Wallet, Activity, DollarSign, ArrowUpRight, PieChart 
} from 'lucide-react';

const SummaryCard = ({ label, value, icon: Icon, colorClass, desc }) => (
  <div className="metric-card p-5 group">
    <div className="flex justify-between items-start mb-2">
      <div className="text-[10px] font-bold text-text-secondary uppercase tracking-widest">{label}</div>
      <Icon size={14} className="text-text-muted group-hover:text-accent-blue transition-colors" />
    </div>
    <div className={`font-mono text-2xl font-extrabold tracking-tight ${colorClass || 'text-text-primary'}`}>
      {value}
    </div>
    {desc && <div className="text-[10px] font-bold text-text-muted mt-1">{desc}</div>}
  </div>
);

export default function PortfolioSummaryCards({ summary }) {
  if (!summary) return (
    <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 animate-pulse">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="h-28 bg-bg-secondary/20 rounded-2xl border border-border-subtle" />
      ))}
    </div>
  );

  const stats = [
    { 
      label: 'Invested', 
      value: `₹${summary.total_invested?.toLocaleString()}`, 
      icon: Wallet 
    },
    { 
      label: 'Current Value', 
      value: `₹${summary.total_current_value?.toLocaleString()}`, 
      icon: Activity, 
      colorClass: summary.total_pnl >= 0 ? 'text-accent-green' : 'text-accent-red' 
    },
    { 
      label: 'Total P&L', 
      value: `${summary.total_pnl >= 0 ? '+' : ''}₹${summary.total_pnl?.toLocaleString()}`, 
      icon: DollarSign, 
      colorClass: summary.total_pnl >= 0 ? 'text-accent-green' : 'text-accent-red' 
    },
    { 
      label: 'Day P&L %', 
      value: `${summary.total_pnl_pct >= 0 ? '+' : ''}${summary.total_pnl_pct?.toFixed(2)}%`, 
      icon: ArrowUpRight, 
      colorClass: summary.total_pnl_pct >= 0 ? 'text-accent-green' : 'text-accent-red' 
    },
    { 
      label: 'Diversification', 
      value: `${summary.diversification_score}%`, 
      icon: PieChart, 
      colorClass: summary.diversification_score >= 70 ? 'text-accent-green' : summary.diversification_score >= 40 ? 'text-amber-500' : 'text-accent-red',
      desc: 'Risk Distribution'
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <Briefcase size={16} className="text-text-muted" />
        <h4 className="m-0 font-bold text-[11px] text-text-muted uppercase tracking-[0.2em]">Live Portfolio Performance</h4>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {stats.map((s, i) => <SummaryCard key={i} {...s} />)}
      </div>
    </div>
  );
}

import { Briefcase } from 'lucide-react';
