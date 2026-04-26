import React from 'react';
import { Newspaper, TrendingUp, TrendingDown, Clock, ExternalLink } from 'lucide-react';

const SentimentBadge = ({ score }) => {
  const isPositive = score > 0.1;
  const isNegative = score < -0.1;
  const absScore = Math.abs(score * 100).toFixed(0);

  if (isPositive) return (
    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent-green/10 text-accent-green text-[10px] font-black uppercase tracking-widest border border-accent-green/40">
      <TrendingUp size={12} /> BULLISH {absScore}%
    </div>
  );
  if (isNegative) return (
    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent-red/10 text-accent-red text-[10px] font-black uppercase tracking-widest border border-accent-red/40">
      <TrendingDown size={12} /> BEARISH {absScore}%
    </div>
  );
  return (
    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-500/10 text-slate-500 text-[10px] font-black uppercase tracking-widest border border-slate-500/20">
      NEUTRAL
    </div>
  );
};

export default function NewsFeed({ data }) {
  const articles = data?.articles || [];
  const sentiment = data?.aggregate_sentiment;

  if (articles.length === 0) return (
    <div className="glass-card p-20 flex flex-col items-center opacity-30">
      <Newspaper size={48} className="mb-4" />
      <p className="font-medium">No recent news found for this selection.</p>
    </div>
  );

  return (
    <div className="space-y-6 pb-20 fade-in">
      {/* Sentiment Summary Banner */}
      {sentiment && (
        <div className="glass-card p-6 border-accent-blue/20 bg-accent-blue/5 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-black uppercase tracking-[0.2em] text-text-secondary mb-2">Market Trend Analysis</div>
            <div className="flex items-center gap-3">
              <SentimentBadge score={sentiment.score} />
              <span className="text-sm font-medium text-text-secondary">
                ({sentiment.positive_count} Positive, {sentiment.negative_count} Negative, {sentiment.neutral_count} Neutral)
              </span>
            </div>
          </div>
          <div className="hidden md:block text-right">
            <div className="text-[10px] font-black uppercase tracking-[0.2em] text-text-secondary mb-1">Signal Confidence</div>
            <div className="text-xl font-black text-accent-blue">{(sentiment.confidence * 100).toFixed(0)}%</div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {articles.map((item, i) => (
          <div key={i} className="glass-card flex flex-col group overflow-hidden">
            <div className="p-6 flex-1 flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <SentimentBadge score={item.sentiment_score} />
                <div className="flex items-center gap-2 text-text-muted text-[10px] font-bold uppercase tracking-widest">
                  <Clock size={12} /> {item.published_at ? new Date(item.published_at).toLocaleDateString() : 'Recent'}
                </div>
              </div>

            <h4 className="text-lg font-black leading-snug mb-3 group-hover:text-accent-blue transition-colors">
              {item.title}
            </h4>
            
            <p className="text-sm text-text-secondary font-medium leading-relaxed line-clamp-3 mb-6">
              {item.description}
            </p>

            <div className="mt-auto flex items-center justify-between pt-4 border-t border-border-subtle/30">
              <span className="text-[10px] font-black text-text-muted bg-bg-secondary px-2.5 py-1 rounded-lg uppercase tracking-widest border border-border-subtle">
                {item.source}
              </span>
              <a 
                href={item.url} 
                target="_blank" 
                rel="noreferrer" 
                className="inline-flex items-center gap-2 text-xs font-black text-accent-blue hover:underline bg-accent-blue/5 px-3 py-1.5 rounded-xl border border-accent-blue/10"
              >
                Read Article <ExternalLink size={14} />
              </a>
            </div>
          </div>
        </div>
      ))}
      </div>
    </div>
  );
}
