import React from 'react';
import './News.css';
import NewsFeed from '../../components/News/NewsFeed';
import { useNews } from '../../hooks/useStock';

export default function News() {
  const { data } = useNews('GENERAL');
  
  return (
    <section className="fade-in">
      <div className="flex items-end gap-3 mb-6">
        <h3 className="text-2xl font-bold m-0 tracking-tight">Global Market News</h3>
      </div>
      <NewsFeed data={data} />
    </section>
  );
}
