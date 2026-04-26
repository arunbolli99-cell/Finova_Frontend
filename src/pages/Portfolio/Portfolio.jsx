import React from 'react';
import './Portfolio.css';
import PortfolioPanel from '../../components/Portfolio/PortfolioPanel';

export default function Portfolio() {
  return (
    <section className="fade-in">
       <div className="flex items-end gap-3 mb-6">
        <h3 className="text-2xl font-bold m-0 tracking-tight text-text-primary">Portfolio Asset List</h3>
      </div>
      <PortfolioPanel />
    </section>
  );
}
