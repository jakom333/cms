export interface CoinMarket {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
  total_volume: number;
  price_change_percentage_1h_in_currency: number | null;
  price_change_percentage_24h_in_currency: number | null;
  price_change_percentage_7d_in_currency: number | null;
  sparkline_in_7d: { price: number[] };
  market_cap_rank: number;
  circulating_supply: number;
}

export type SortKey =
  | 'market_cap_rank'
  | 'current_price'
  | 'price_change_percentage_24h'
  | 'total_volume'
  | 'market_cap';

export type SortDirection = 'asc' | 'desc';

export type CategoryFilter = 'all' | 'defi' | 'layer1' | 'stablecoin';

export interface RateLimitError {
  type: 'RATE_LIMIT';
  retryAfter: number;
}
