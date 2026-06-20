import { useQuery } from '@tanstack/react-query';
import type { CoinMarket, RateLimitError } from '../types/coin';
import { generateMockData } from '../mock/mockData';

async function fetchMarkets(): Promise<CoinMarket[]> {
  const params = new URLSearchParams({
    vs_currency: 'usd',
    order: 'market_cap_desc',
    per_page: '100',
    page: '1',
    sparkline: 'true',
    price_change_percentage: '1h,24h,7d',
  });

  const res = await fetch(`/api/coingecko/api/v3/coins/markets?${params}`);

  if (res.status === 429) {
    const retryAfter = parseInt(res.headers.get('Retry-After') ?? '60', 10);
    const err: RateLimitError = { type: 'RATE_LIMIT', retryAfter };
    throw err;
  }

  if (!res.ok) {
    throw new Error(`CoinGecko API error: ${res.status} ${res.statusText}`);
  }

  return res.json();
}

export function useMarketData() {
  return useQuery<CoinMarket[], RateLimitError | Error>({
    queryKey: ['market', 'coins'],
    queryFn: async () => {
      try {
        return await fetchMarkets();
      } catch (err: unknown) {
        if ((err as RateLimitError).type === 'RATE_LIMIT') throw err;
        console.warn('CoinGecko unavailable, falling back to mock data:', err);
        return generateMockData();
      }
    },
    staleTime: 50_000,
    refetchInterval: 60_000,
    retry: 2,
  });
}
