import { useEffect, useState, useMemo, useCallback } from 'react';
import { useMarketData } from '../hooks/useMarketData';
import { useMarketStore, getCoinCategory } from '../store/marketStore';
import type { SortKey, CategoryFilter } from '../types/coin';

const categoryOptions: { label: string; value: CategoryFilter }[] = [
  { label: 'All', value: 'all' },
  { label: 'DeFi', value: 'defi' },
  { label: 'Layer 1', value: 'layer1' },
  { label: 'Stablecoin', value: 'stablecoin' },
];

const sortOptions: { label: string; value: SortKey }[] = [
  { label: 'Rank', value: 'market_cap_rank' },
  { label: 'Price', value: 'current_price' },
  { label: '24h Change', value: 'price_change_percentage_24h' },
  { label: 'Volume', value: 'total_volume' },
  { label: 'Market Cap', value: 'market_cap' },
];

export default function FilterBar() {
  const { data } = useMarketData();
  const {
    searchQuery,
    sortKey,
    sortDirection,
    categoryFilter,
    setSearch,
    setSort,
    toggleSortDirection,
    setCategoryFilter,
  } = useMarketStore();

  const [localSearch, setLocalSearch] = useState(searchQuery);

  useEffect(() => {
    const timer = setTimeout(() => setSearch(localSearch), 200);
    return () => clearTimeout(timer);
  }, [localSearch, setSearch]);

  const filteredCount = useMemo(() => {
    if (!data) return 0;
    const filtered = data.filter((coin) => {
      const matchesSearch =
        coin.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        coin.symbol.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory =
        categoryFilter === 'all' || getCoinCategory(coin.id) === categoryFilter;
      return matchesSearch && matchesCategory;
    });
    return filtered.length;
  }, [data, searchQuery, categoryFilter]);

  const handleSortChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      setSort(e.target.value as SortKey);
    },
    [setSort]
  );

  return (
    <div className="flex items-center flex-wrap gap-3 px-4 py-2.5 bg-deeper border-b border-white/5">
      <input
        type="text"
        placeholder="Search by name or symbol..."
        value={localSearch}
        onChange={(e) => setLocalSearch(e.target.value)}
        className="bg-surface border border-white/10 rounded px-3 py-1.5 text-sm text-gray-200 placeholder-gray-500 w-64 outline-none focus:border-cyan-accent/50 transition-colors font-sans"
      />

      <div className="flex items-center gap-1">
        {categoryOptions.map((opt) => (
          <button
            key={opt.value}
            onClick={() => setCategoryFilter(opt.value)}
            className={`px-3 py-1.5 text-xs font-medium rounded transition-colors ${
              categoryFilter === opt.value
                ? 'text-cyan-accent border border-cyan-accent/50 bg-cyan-accent/5'
                : 'text-gray-400 border border-transparent hover:text-gray-200'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2 ml-auto">
        <label className="text-xs text-gray-500">Sort by</label>
        <select
          value={sortKey}
          onChange={handleSortChange}
          className="bg-surface border border-white/10 rounded px-2 py-1.5 text-sm text-gray-200 outline-none focus:border-cyan-accent/50 cursor-pointer"
        >
          {sortOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <button
          onClick={toggleSortDirection}
          className="px-2 py-1.5 text-sm text-gray-400 hover:text-gray-200 transition-colors"
        >
          {sortDirection === 'asc' ? '\u2191' : '\u2193'}
        </button>
      </div>

      <span className="text-xs text-gray-500 whitespace-nowrap">
        Showing {filteredCount} of {data?.length ?? 0} coins
      </span>
    </div>
  );
}
