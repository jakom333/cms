import { useEffect, useState, useMemo } from 'react';
import { useMarketData } from '../hooks/useMarketData';
import { formatMarketCap } from '../utils/formatters';

export default function MarketPulseBar() {
  const { data, isFetching, dataUpdatedAt, refetch } = useMarketData();
  const [timeAgo, setTimeAgo] = useState('');
  const [isStale, setIsStale] = useState(false);

  useEffect(() => {
    if (!dataUpdatedAt) return;
    const tick = () => {
      const seconds = Math.floor((Date.now() - dataUpdatedAt) / 1000);
      if (seconds < 5) {
        setTimeAgo('just now');
      } else {
        setTimeAgo(`${seconds}s ago`);
      }
      setIsStale(seconds > 90);
    };
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [dataUpdatedAt]);

  const pulseBarValues = useMemo(() => {
    if (!data || data.length === 0) return null;
    const totalMarketCap = data.reduce((sum, c) => sum + c.market_cap, 0);
    const btc = data.find((c) => c.id === 'bitcoin');
    const btcDom = btc ? (btc.market_cap / totalMarketCap) * 100 : 0;
    const gainers = data.filter(
      (c) => (c.price_change_percentage_24h_in_currency ?? 0) > 0
    ).length;
    const losers = data.filter(
      (c) => (c.price_change_percentage_24h_in_currency ?? 0) < 0
    ).length;
    return { totalMarketCap, btcDom, gainers, losers };
  }, [data]);

  return (
    <div className="h-12 bg-surface flex items-center px-4 gap-4 text-xs font-mono-data border-b border-white/5 overflow-x-auto">
      <div className="flex items-center gap-2 shrink-0">
        <span
          className={`w-2 h-2 rounded-full ${
            isFetching
              ? 'bg-green-400 animate-pulse-dot'
              : isStale
              ? 'bg-yellow-400'
              : 'bg-green-400/50'
          }`}
        />
        <span className={`font-semibold tracking-wider ${isStale ? 'text-yellow-400' : 'text-green-400'}`}>
          {isStale ? 'STALE' : 'LIVE'}
        </span>
      </div>

      {pulseBarValues ? (
        <>
          <span className="text-gray-400 shrink-0">| Mkt Cap</span>
          <span className="text-gray-200 font-medium shrink-0">
            {formatMarketCap(pulseBarValues.totalMarketCap)}
          </span>

          <span className="text-gray-400 shrink-0">| BTC Dom</span>
          <span className="text-gray-200 font-medium shrink-0">
            {pulseBarValues.btcDom.toFixed(1)}%
          </span>

          <span className="text-gray-400 shrink-0">|</span>
          <span className="text-cyan-400 shrink-0">{pulseBarValues.gainers}</span>
          <span className="text-gray-500 shrink-0">/</span>
          <span className="text-red-400 shrink-0">{pulseBarValues.losers}</span>
          <span className="text-gray-500 shrink-0">G/L</span>

          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="ml-auto shrink-0 text-gray-400 hover:text-gray-200 disabled:opacity-50 transition-colors"
            title="Refresh data"
          >
            <svg
              className={`w-4 h-4 ${isFetching ? 'animate-spin' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>

          <span className="text-gray-500 shrink-0">
            Updated {timeAgo || '...'}
          </span>
        </>
      ) : (
        <>
          <div className="skeleton-shimmer h-3 w-24 shrink-0" />
          <div className="skeleton-shimmer h-3 w-16 shrink-0" />
          <div className="skeleton-shimmer h-3 w-20 shrink-0" />
          <div className="skeleton-shimmer h-3 w-12 shrink-0" />
        </>
      )}
    </div>
  );
}
