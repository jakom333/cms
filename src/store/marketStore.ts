import { create } from 'zustand';
import type { SortKey, SortDirection, CategoryFilter } from '../types/coin';

const categoryMap: Record<string, CategoryFilter> = {
  bitcoin: 'layer1',
  ethereum: 'layer1',
  solana: 'layer1',
  cardano: 'layer1',
  avalanche: 'layer1',
  near: 'layer1',
  polkadot: 'layer1',
  tron: 'layer1',
  uniswap: 'defi',
  chainlink: 'defi',
  'avalanche-2': 'layer1',
  polygon: 'layer1',
  'wrapped-bitcoin': 'defi',
  dai: 'stablecoin',
  'usd-coin': 'stablecoin',
  tether: 'stablecoin',
};

export function getCoinCategory(coinId: string): CategoryFilter {
  return categoryMap[coinId] ?? 'all';
}

interface MarketStore {
  searchQuery: string;
  sortKey: SortKey;
  sortDirection: SortDirection;
  selectedCoinId: string | null;
  categoryFilter: CategoryFilter;
  setSearch: (query: string) => void;
  setSort: (key: SortKey) => void;
  toggleSortDirection: () => void;
  setSelectedCoin: (id: string) => void;
  clearSelectedCoin: () => void;
  setCategoryFilter: (filter: CategoryFilter) => void;
}

export const useMarketStore = create<MarketStore>((set) => ({
  searchQuery: '',
  sortKey: 'market_cap_rank',
  sortDirection: 'asc',
  selectedCoinId: null,
  categoryFilter: 'all',
  setSearch: (searchQuery) => set({ searchQuery }),
  setSort: (sortKey) =>
    set((state) => ({
      sortKey,
      sortDirection: state.sortKey === sortKey ? (state.sortDirection === 'asc' ? 'desc' : 'asc') : 'desc',
    })),
  toggleSortDirection: () =>
    set((state) => ({
      sortDirection: state.sortDirection === 'asc' ? 'desc' : 'asc',
    })),
  setSelectedCoin: (selectedCoinId) => set({ selectedCoinId }),
  clearSelectedCoin: () => set({ selectedCoinId: null }),
  setCategoryFilter: (categoryFilter) => set({ categoryFilter }),
}));
