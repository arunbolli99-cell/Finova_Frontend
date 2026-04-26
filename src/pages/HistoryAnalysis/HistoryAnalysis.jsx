import React from 'react';
import './HistoryAnalysis.css';
import HistoryAnalysisPanel from '../../components/Analysis/HistoryAnalysisPanel';

export default function HistoryAnalysis() {
  return (
    <section className="fade-in">
      <div className="mb-8">
        <h3 className="text-3xl font-black tracking-tight">Holding History Analysis</h3>
      </div>
      <HistoryAnalysisPanel />
    </section>
  );
}
