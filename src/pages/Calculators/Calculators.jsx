import React from 'react';
import './Calculators.css';
import CalculatorsHub from '../../components/Calculators/CalculatorsHub';

export default function Calculators() {
  return (
    <section className="fade-in">
      <div className="mb-8">
        <h3 className="text-3xl font-black tracking-tight">Financial Calculations</h3>
        <p className="text-sm text-text-muted font-medium mt-1">Smarter data tools for precision investing.</p>
      </div>
      <CalculatorsHub />
    </section>
  );
}
