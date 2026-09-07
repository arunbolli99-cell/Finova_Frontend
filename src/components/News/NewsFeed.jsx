import React from 'react';
import { Newspaper, TrendingUp, TrendingDown, Clock, ExternalLink, RefreshCw, AlertCircle } from 'lucide-react';

const SentimentBadge = ({ score }) => {
  const isPositive = score > 0.05;
  const isNegative = score < -0.05;
  const absScore = Math.abs((score || 0) * 100).toFixed(0);

  if (isPositive) return (
    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent-green/10 text-accent-green text-[10px] font-black uppercase tracking-widest border border-accent-green/30">
      <TrendingUp size={12} /> BULLISH {absScore > 0 ? `${absScore}%` : ''}
    </div>
  );
  if (isNegative) return (
    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent-red/10 text-accent-red text-[10px] font-black uppercase tracking-widest border border-accent-red/30">
      <TrendingDown size={12} /> BEARISH {absScore > 0 ? `${absScore}%` : ''}
    </div>
  );
  return (
    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-500/10 text-slate-400 text-[10px] font-black uppercase tracking-widest border border-slate-500/20">
      NEUTRAL
    </div>
  );
};

const NewsSkeletonCard = () => (
  <div className="glass-card flex flex-col p-6 animate-pulse space-y-4">
    <div className="flex items-center justify-between">
      <div className="h-5 w-24 bg-bg-secondary rounded-full" />
      <div className="h-4 w-20 bg-bg-secondary rounded-md" />
    </div>
    <div className="h-6 w-5/6 bg-bg-secondary rounded-lg" />
    <div className="space-y-2">
      <div className="h-4 w-full bg-bg-secondary rounded" />
      <div className="h-4 w-4/5 bg-bg-secondary rounded" />
    </div>
    <div className="pt-4 border-t border-border-subtle/30 flex items-center justify-between mt-auto">
      <div className="h-4 w-16 bg-bg-secondary rounded" />
      <div className="h-6 w-24 bg-bg-secondary rounded-xl" />
    </div>
  </div>
);

export default function NewsFeed({ data, isLoading, isError, onRetry, filterSentiment }) {
  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="glass-card p-6 flex items-center justify-between animate-pulse">
          <div className="space-y-2">
            <div className="h-4 w-32 bg-bg-secondary rounded" />
            <div className="h-6 w-48 bg-bg-secondary rounded" />
          </div>
          <div className="h-8 w-24 bg-bg-secondary rounded-xl" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3, 4, 5, 6].map((idx) => (
            <NewsSkeletonCard key={idx} />
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="glass-card p-12 text-center flex flex-col items-center justify-center space-y-4">
        <AlertCircle size={44} className="text-accent-red" />
        <h4 className="text-lg font-bold">Unable to Load News Stream</h4>
        <p className="text-sm text-text-secondary max-w-md">
          There was a temporary issue retrieving the latest market intelligence. Click below to retry.
        </p>
        {onRetry && (
          <button onClick={onRetry} className="btn-primary mt-2">
            <RefreshCw size={16} /> Retry Fetching News
          </button>
        )}
      </div>
    );
  }

  const rawArticles = data?.articles || [];
  const sentiment = data?.aggregate_sentiment;

  // Apply optional client-side sentiment filtering if requested
  const articles = filterSentiment && filterSentiment !== 'ALL'
    ? rawArticles.filter((item) => {
        const itemSentiment = item.sentiment?.toUpperCase();
        if (filterSentiment === 'BULLISH') return itemSentiment === 'POSITIVE' || item.sentiment_score > 0.05;
        if (filterSentiment === 'BEARISH') return itemSentiment === 'NEGATIVE' || item.sentiment_score < -0.05;
        if (filterSentiment === 'NEUTRAL') return itemSentiment === 'NEUTRAL' || (Math.abs(item.sentiment_score || 0) <= 0.05);
        return true;
      })
    : rawArticles;

  if (articles.length === 0) {
    return (
      <div className="glass-card p-16 flex flex-col items-center justify-center text-center space-y-4">
        <div className="p-4 rounded-2xl bg-bg-secondary/60 text-accent-blue mb-2">
          <Newspaper size={40} />
        </div>
        <h4 className="text-xl font-bold">No Matching Headlines</h4>
        <p className="text-sm text-text-secondary max-w-md">
          No recent stories match your current filter criteria. Try resetting your filters or refreshing the feed.
        </p>
        {onRetry && (
          <button onClick={onRetry} className="btn-primary mt-2">
            <RefreshCw size={16} /> Refresh Market Feed
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12 fade-in">
      {/* Sentiment Summary Banner */}
      {sentiment && (
        <div className="glass-card p-6 border-accent-blue/20 bg-accent-blue/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="text-[10px] font-black uppercase tracking-[0.2em] text-text-secondary mb-2">
              Market Sentiment Analysis
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <SentimentBadge score={sentiment.score} />
              <span className="text-sm font-medium text-text-secondary">
                {sentiment.positive_count ?? 0} Bullish • {sentiment.negative_count ?? 0} Bearish • {sentiment.neutral_count ?? 0} Neutral
              </span>
            </div>
          </div>
          <div className="text-left sm:text-right">
            <div className="text-[10px] font-black uppercase tracking-[0.2em] text-text-secondary mb-1">
              Confidence Index
            </div>
            <div className="text-2xl font-black text-accent-blue">
              {((sentiment.confidence || 0.75) * 100).toFixed(0)}%
            </div>
          </div>
        </div>
      )}

      {/* News Article Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {articles.map((item, i) => {
          let formattedDate = 'Recent';
          if (item.published_at) {
            try {
              const d = new Date(item.published_at);
              if (!isNaN(d.getTime())) {
                formattedDate = d.toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                });
              }
            } catch (e) {
              formattedDate = 'Recent';
            }
          }

          return (
            <div
              key={`${item.url || item.title}-${i}`}
              className="glass-card flex flex-col group overflow-hidden border border-border-subtle hover:border-accent-blue/50 transition-all duration-300"
            >
              {item.image_url && (
                <div className="w-full h-44 overflow-hidden bg-bg-secondary relative">
                  <img
                    src={item.image_url}
                    alt={item.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => {
                      // Hide broken image container cleanly
                      e.currentTarget.parentElement.style.display = 'none';
                    }}
                  />
                </div>
              )}

              <div className="p-6 flex-1 flex flex-col">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <SentimentBadge score={item.sentiment_score} />
                  <div className="flex items-center gap-1.5 text-text-muted text-[10px] font-bold uppercase tracking-wider shrink-0">
                    <Clock size={12} /> {formattedDate}
                  </div>
                </div>

                <h4 className="text-base sm:text-lg font-bold leading-snug mb-2 text-text-primary group-hover:text-accent-blue transition-colors">
                  {item.title}
                </h4>

                {item.description && (
                  <p className="text-xs sm:text-sm text-text-secondary font-normal leading-relaxed line-clamp-3 mb-6">
                    {item.description}
                  </p>
                )}

                <div className="mt-auto flex items-center justify-between pt-4 border-t border-border-subtle/30">
                  <span className="text-[10px] font-black text-text-muted bg-bg-secondary px-2.5 py-1 rounded-lg uppercase tracking-wider border border-border-subtle truncate max-w-[140px]">
                    {item.source || 'Market Feed'}
                  </span>
                  {item.url && (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-accent-blue hover:text-accent-blue-hover bg-accent-blue/10 hover:bg-accent-blue/20 px-3 py-1.5 rounded-xl border border-accent-blue/20 transition-all"
                    >
                      Read Full Article <ExternalLink size={13} />
                    </a>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

