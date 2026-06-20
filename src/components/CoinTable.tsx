import { useMemo } from 'react';
import { List } from 'react-window';
import type { CSSProperties } from 'react';
import { useMarketData } from '../hooks/useMarketData';
import { useMarketStore, getCoinCategory } from '../store/marketStore';
import type { CoinMarket, SortKey } from '../types/coin';
import CoinRow from './CoinRow';

const ROW_HEIGHT = 52;

const columns: { key: SortKey | null; label: string; width: string }[] = [
  { key: 'market_cap_rank', label: '#', width: 'w-10' },
  { key: null, label: 'Name', width: 'min-w-0 flex-1' },
  { key: 'current_price', label: 'Price', width: 'w-[110px]' },
  { key: null, label: '1h%', width: 'w-[80px]' },
  { key: 'price_change_percentage_24h', label: '24h%', width: 'w-[80px]' },
  { key: null, label: '7d%', width: 'w-[80px]' },
  { key: 'market_cap', label: 'Market Cap', width: 'w-[120px]' },
  { key: 'total_volume', label: 'Volume', width: 'w-[120px]' },
  { key: null, label: '7d Chart', width: 'w-[120px]' },
];

function sortCoins(coins: CoinMarket[], key: SortKey, direction: 'asc' | 'desc'): CoinMarket[] {
  return [...coins].sort((a, b) => {
    let aVal: number;
    let bVal: number;
    switch (key) {
      case 'market_cap_rank':
        aVal = a.market_cap_rank;
        bVal = b.market_cap_rank;
        break;
      case 'current_price':
        aVal = a.current_price;
        bVal = b.current_price;
        break;
      case 'price_change_percentage_24h':
        aVal = a.price_change_percentage_24h_in_currency ?? 0;
        bVal = b.price_change_percentage_24h_in_currency ?? 0;
        break;
      case 'total_volume':
        aVal = a.total_volume;
        bVal = b.total_volume;
        break;
      case 'market_cap':
        aVal = a.market_cap;
        bVal = b.market_cap;
        break;
    }
    return direction === 'asc' ? aVal - bVal : bVal - aVal;
  });
}

interface CoinRowData {
  coin: CoinMarket;
  isSelected: boolean;
  onSelect: (id: string) => void;
}

interface RowComponentExtraProps {
  data: CoinRowData[];
}

function RowComponent({
  index,
  style,
  data,
}: {
  index: number;
  style: CSSProperties;
  data: CoinRowData[];
}) {
  const row = data[index];
  if (!row) return null;
  return <CoinRow coin={row.coin} style={style} isSelected={row.isSelected} onSelect={row.onSelect} />;
}

export default function CoinTable() {
  const { data, isLoading } = useMarketData();
  const {
    searchQuery,
    sortKey,
    sortDirection,
    categoryFilter,
    selectedCoinId,
    setSelectedCoin,
    setSort,
  } = useMarketStore();

  const filteredAndSorted = useMemo(() => {
    if (!data) return [];
    let filtered = data.filter((coin) => {
      const matchesSearch =
        coin.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        coin.symbol.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory =
        categoryFilter === 'all' || getCoinCategory(coin.id) === categoryFilter;
      return matchesSearch && matchesCategory;
    });
    filtered = sortCoins(filtered, sortKey, sortDirection);
    return filtered;
  }, [data, searchQuery, sortKey, sortDirection, categoryFilter]);

  const rowData: CoinRowData[] = useMemo(
    () =>
      filteredAndSorted.map((coin) => ({
        coin,
        isSelected: selectedCoinId === coin.id,
        onSelect: setSelectedCoin,
      })),
    [filteredAndSorted, selectedCoinId, setSelectedCoin]
  );

  if (isLoading && !data) {
    return (
      <div className="flex-1 px-4 py-3 overflow-hidden">
        <div className="space-y-2">
          {Array.from({ length: 20 }).map((_, i) => (
            <div key={i} className="skeleton-shimmer h-[52px] w-full" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
      <div className="flex items-center px-4 h-9 shrink-0 text-xs text-gray-500 font-medium border-b border-white/5 bg-deeper/80 sticky top-0 z-10">
        {columns.map((col) => (
          <div
            key={col.label}
            className={`${col.width} shrink-0 flex items-center ${
              col.label === 'Name'
                ? 'justify-start'
                : col.key
                  ? 'justify-end cursor-pointer hover:text-gray-300 transition-colors'
                  : 'justify-end'
            }`}
            onClick={() => col.key && setSort(col.key)}
          >
            {col.label}
            {col.key === sortKey && (
              <span className="ml-1 text-cyan-accent">
                {sortDirection === 'asc' ? '\u2191' : '\u2193'}
              </span>
            )}
          </div>
        ))}
      </div>

      <div className="flex-1 relative">
        <List<RowComponentExtraProps>
          rowCount={rowData.length}
          rowHeight={ROW_HEIGHT}
          rowComponent={RowComponent}
          rowProps={{ data: rowData }}
          overscanCount={10}
          style={{ position: 'absolute', inset: 0 }}
        />
      </div>
    </div>
  );
}
