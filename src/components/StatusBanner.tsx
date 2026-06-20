import { useEffect, useState } from 'react';
import { useMarketData } from '../hooks/useMarketData';
import type { RateLimitError } from '../types/coin';

export default function StatusBanner() {
  const { error, dataUpdatedAt, refetch } = useMarketData();
  const [isStale, setIsStale] = useState(false);
  const [staleMinutes, setStaleMinutes] = useState(0);
  const [displayCountdown, setDisplayCountdown] = useState(0);

  const isRateLimit =
    error !== null && (error as RateLimitError).type === 'RATE_LIMIT';

  useEffect(() => {
    if (!isRateLimit) {
      return;
    }
    const retryAfter = (error as RateLimitError).retryAfter;
    let countdown = retryAfter;
    const id = setInterval(() => {
      countdown -= 1;
      setDisplayCountdown(countdown);
      if (countdown <= 0) {
        clearInterval(id);
        refetch();
      }
    }, 1000);
    return () => clearInterval(id);
  }, [isRateLimit, error, refetch]);

  useEffect(() => {
    if (!dataUpdatedAt) return;
    const tick = () => {
      const seconds = Math.floor((Date.now() - dataUpdatedAt) / 1000);
      setIsStale(seconds > 120);
      setStaleMinutes(Math.floor(seconds / 60));
    };
    const id = setInterval(tick, 10_000);
    return () => clearInterval(id);
  }, [dataUpdatedAt]);

  if (error && isRateLimit) {
    return (
      <div className="flex items-center gap-3 px-4 py-2 bg-amber-900/30 border-b border-amber-700/30 text-sm">
        <span className="text-amber-400 font-medium">Rate limit hit.</span>
        <span className="text-amber-300">
          Retrying in {displayCountdown}s...
        </span>
      </div>
    );
  }

  if (error) {
    const message =
      error instanceof Error ? error.message : 'Failed to fetch market data.';
    return (
      <div className="flex items-center gap-3 px-4 py-2 bg-red-900/30 border-b border-red-700/30 text-sm">
        <span className="text-red-400 font-medium">Error:</span>
        <span className="text-red-300">{message}</span>
        <button
          onClick={() => refetch()}
          className="ml-auto px-3 py-1 text-xs font-medium bg-red-800/50 text-red-200 rounded hover:bg-red-700/50 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  if (isStale) {
    return (
      <div className="flex items-center gap-3 px-4 py-2 border border-yellow-700/30 border-x-0 border-t-0 text-sm">
        <span className="text-yellow-400">Data may be outdated</span>
        <span className="text-yellow-300/70">
          — last refreshed {staleMinutes}m ago
        </span>
      </div>
    );
  }

  return null;
}
