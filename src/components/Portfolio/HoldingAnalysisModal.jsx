import React from 'react';
import { X, Activity } from 'lucide-react';
import { useHistory } from '../../hooks/useStock';
import LoadingSpinner from '../common/LoadingSpinner';
import ErrorCard from '../common/ErrorCard';
import { RSIChart, MACDChart } from '../Charts/IndicatorCharts';

export default function HoldingAnalysisModal({ symbol, onClose }) {
  const history = useHistory(symbol, '6mo');

  const isLoading = history.isLoading;
  const isError = history.error;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex flex-col items-center justify-center p-4">
      <div className="bg-bg-primary border border-border-subtle rounded-2xl p-6 max-w-4xl w-full shadow-2xl flex flex-col relative max-h-[90vh]">
        
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-text-muted hover:text-text-primary bg-bg-secondary rounded-full hover:bg-bg-card transition-all z-10"
        >
          <X size={18} />
        </button>

        <div className="flex items-center gap-3 mb-6 border-b border-border-subtle pb-4">
          <div className="w-10 h-10 rounded-xl bg-accent-blue/10 flex items-center justify-center text-accent-blue shadow-[var(--glow-blue)]">
            <Activity size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold flex items-center gap-2">
              Technical Analysis <span className="text-text-muted font-normal text-sm">— {symbol}</span>
            </h2>
            <p className="text-xs text-text-muted mt-1 uppercase tracking-widest font-semibold">Holdings Insights</p>
          </div>
        </div>

        <div className="overflow-y-auto flex-1 pr-2 custom-scrollbar">
          {isLoading && <LoadingSpinner text={`Computing indicators for ${symbol}...`} />}
          
          {isError && (
             <ErrorCard message={history.error?.message || "Failed to load indicator data."} />
          )}

          {!isLoading && !isError && history.data && (
            <div className="space-y-6 fade-in">

              <RSIChart data={history.data.data} />
              <MACDChart data={history.data.data} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
