import React, { useState } from 'react';
import './News.css';
import NewsFeed from '../../components/News/NewsFeed';
import { useNews } from '../../hooks/useStock';
import { Search, RefreshCw, Newspaper, Sparkles, Filter, TrendingUp, TrendingDown, Layers } from 'lucide-react';

const SECTORS = [
  { id: 'GENERAL', label: 'All Market News', icon: '🌐' },
  { id: '^NSEI', label: 'Nifty 50', icon: '⚡' },
  { id: 'RELIANCE', label: 'Reliance', icon: '🏢' },
  { id: 'TCS', label: 'TCS & Tech', icon: '💻' },
  { id: 'HDFCBANK', label: 'HDFC & Banking', icon: '🏦' },
  { id: 'TATAMOTORS', label: 'Auto Sector', icon: '🚗' },
  { id: 'SUNPHARMA', label: 'Pharma & Health', icon: '💊' },
];

export default function News() {
  const [selectedCategory, setSelectedCategory] = useState('GENERAL');
  const [customSymbol, setCustomSymbol] = useState('');
  const [activeSymbol, setActiveSymbol] = useState('GENERAL');
  const [filterSentiment, setFilterSentiment] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const { data, isLoading, isFetching, isError, refetch } = useNews(activeSymbol);

  const handleSelectCategory = (catId) => {
    setSelectedCategory(catId);
    setCustomSymbol('');
    setActiveSymbol(catId);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = customSymbol.trim().toUpperCase();
    if (trimmed) {
      setSelectedCategory('CUSTOM');
      setActiveSymbol(trimmed);
    } else {
      setSelectedCategory('GENERAL');
      setActiveSymbol('GENERAL');
    }
  };

  // Filter articles by search query if user searches text within articles
  const filteredData = React.useMemo(() => {
    if (!data?.articles) return data;
    if (!searchQuery.trim()) return data;

    const q = searchQuery.toLowerCase();
    const filtered = data.articles.filter(
      (a) =>
        (a.title && a.title.toLowerCase().includes(q)) ||
        (a.description && a.description.toLowerCase().includes(q)) ||
        (a.source && a.source.toLowerCase().includes(q))
    );

    return {
      ...data,
      articles: filtered,
    };
  }, [data, searchQuery]);

  return (
    <section className="space-y-8 fade-in">
      {/* Header Banner */}
      <div className="glass-card p-6 sm:p-8 bg-gradient-to-r from-bg-card via-bg-card to-accent-blue/5 border border-border-subtle relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-accent-blue mb-2">
              <Sparkles size={15} /> Real-Time Intelligence & Insights
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-text-primary">
              Market News & Sentiment
            </h2>
            <p className="text-sm text-text-secondary mt-1 max-w-xl">
              Live financial headlines, algorithmic VADER sentiment analysis, and breaking stories across Indian & global markets.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => refetch()}
              disabled={isLoading || isFetching}
              className="btn-primary shrink-0"
              title="Refresh News Stream"
            >
              <RefreshCw size={16} className={isFetching ? 'animate-spin' : ''} />
              <span>{isFetching ? 'Refreshing...' : 'Refresh Feed'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Control Bar: Categories & Search */}
      <div className="space-y-4">
        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {SECTORS.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => handleSelectCategory(cat.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all duration-200 border ${
                  isSelected
                    ? 'bg-accent-blue text-white border-accent-blue shadow-md shadow-accent-blue/20 scale-[1.02]'
                    : 'bg-bg-card text-text-secondary hover:text-text-primary hover:bg-bg-secondary/60 border-border-subtle'
                }`}
              >
                <span>{cat.icon}</span>
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Search & Secondary Filter Bar */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          {/* Custom Stock Ticker Input */}
          <form onSubmit={handleSearchSubmit} className="md:col-span-5 flex gap-2">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" />
              <input
                type="text"
                placeholder="Search stock ticker (e.g. INFY, ZOMATO)..."
                value={customSymbol}
                onChange={(e) => setCustomSymbol(e.target.value)}
                className="w-full bg-bg-card border border-border-subtle rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-blue focus:ring-1 focus:ring-accent-blue transition-all"
              />
            </div>
            <button type="submit" className="btn-primary text-xs px-4 py-2.5 shrink-0">
              Lookup
            </button>
          </form>

          {/* Filter Headlines Text */}
          <div className="md:col-span-4 relative">
            <Filter size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" />
            <input
              type="text"
              placeholder="Filter headlines & keywords..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-bg-card border border-border-subtle rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-blue focus:ring-1 focus:ring-accent-blue transition-all"
            />
          </div>

          {/* Sentiment Filter Segment */}
          <div className="md:col-span-3 flex items-center bg-bg-card border border-border-subtle rounded-xl p-1 justify-between text-[11px] font-bold">
            {['ALL', 'BULLISH', 'BEARISH', 'NEUTRAL'].map((mode) => (
              <button
                key={mode}
                onClick={() => setFilterSentiment(mode)}
                className={`flex-1 py-1.5 px-2 rounded-lg text-center transition-all ${
                  filterSentiment === mode
                    ? 'bg-bg-secondary text-accent-blue font-black shadow-sm'
                    : 'text-text-muted hover:text-text-primary'
                }`}
              >
                {mode === 'ALL' ? 'All' : mode === 'BULLISH' ? 'Bull' : mode === 'BEARISH' ? 'Bear' : 'Neu'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Active Selection Indicator */}
      <div className="flex items-center justify-between text-xs text-text-muted px-1">
        <div className="flex items-center gap-2 font-medium">
          <Newspaper size={14} className="text-accent-blue" />
          <span>
            Displaying news for{' '}
            <strong className="text-text-primary">
              {activeSymbol === 'GENERAL'
                ? 'Global & Indian Markets'
                : activeSymbol.replace('.NS', '')}
            </strong>
          </span>
        </div>
        {filteredData?.articles && (
          <span className="font-semibold">
            {filteredData.articles.length} {filteredData.articles.length === 1 ? 'Article' : 'Articles'} Found
          </span>
        )}
      </div>

      {/* News Feed Stream */}
      <NewsFeed
        data={filteredData}
        isLoading={isLoading}
        isError={isError}
        onRetry={() => refetch()}
        filterSentiment={filterSentiment}
      />
    </section>
  );
}

