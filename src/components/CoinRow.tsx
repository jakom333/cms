import { useState } from 'react';
import type { CoinMarket } from '../types/coin';
import {
  formatPrice,
  formatMarketCap,
  formatVolume,
  formatPercent,
  getChangeColor,
  getDirectionSymbol,
} from '../utils/formatters';
import SparklineChart from './SparklineChart';

interface CoinRowProps {
  coin: CoinMarket;
  style: React.CSSProperties;
  isSelected: boolean;
  onSelect: (id: string) => void;
}

function CoinImage({ coin }: { coin: CoinMarket }) {
  const [error, setError] = useState(false);
  if (coin.image && !error) {
    return (
      <img
        src={coin.image}
        alt={coin.symbol}
        width={24}
        height={24}
        className="rounded-full shrink-0"
        loading="lazy"
        onError={() => setError(true)}
      />
    );
  }
  return (
    <div className="w-6 h-6 rounded-full bg-surface-light flex items-center justify-center shrink-0 text-xs font-bold text-gray-400">
      {coin.symbol.charAt(0).toUpperCase()}
    </div>
  );
}

export default function CoinRow({ coin, style, isSelected, onSelect }: CoinRowProps) {
  const sparklinePrices = coin.sparkline_in_7d?.price ?? [];
  const lastPrice = sparklinePrices[sparklinePrices.length - 1] ?? coin.current_price;
  const sparklinePositive = sparklinePrices.length > 1
    ? lastPrice >= sparklinePrices[0]
    : true;

  return (
    <div
      style={style}
      onClick={() => onSelect(coin.id)}
      className={`flex items-center px-4 text-sm border-b border-white/5 cursor-pointer transition-colors ${
        isSelected
          ? 'bg-cyan-accent/5 border-l-2 border-l-cyan-accent'
          : 'hover:bg-white/[0.02] border-l-2 border-l-transparent'
      }`}
    >
      <div className="w-10 text-gray-500 text-xs font-mono-data shrink-0">
        {coin.market_cap_rank}
      </div>

      <div className="flex items-center gap-2 min-w-0 flex-1">
        <CoinImage coin={coin} />
        <div className="truncate">
          <span className="text-gray-200 font-medium font-sans">
            {coin.name}
          </span>
          <span className="text-gray-500 text-xs ml-1.5 font-mono-data uppercase">
            {coin.symbol}
          </span>
        </div>
      </div>

      <div className="w-[110px] shrink-0 text-right font-mono-data text-gray-200 tabular-nums">
        {formatPrice(coin.current_price)}
      </div>

      <PercentCell value={coin.price_change_percentage_1h_in_currency} width={80} />
      <PercentCell value={coin.price_change_percentage_24h_in_currency} width={80} />
      <PercentCell value={coin.price_change_percentage_7d_in_currency} width={80} />

      <div className="w-[120px] shrink-0 text-right font-mono-data text-gray-300 tabular-nums text-xs">
        {formatMarketCap(coin.market_cap)}
      </div>

      <div className="w-[120px] shrink-0 text-right font-mono-data text-gray-300 tabular-nums text-xs">
        {formatVolume(coin.total_volume)}
      </div>

      <div className="w-[120px] shrink-0 flex justify-end">
        <SparklineChart
          prices={sparklinePrices}
          width={100}
          height={28}
          positive={sparklinePositive}
        />
      </div>
    </div>
  );
}

function PercentCell({ value, width }: { value: number | null; width: number }) {
  return (
    <div className={`shrink-0 text-right font-mono-data tabular-nums text-xs ${getChangeColor(value)}`} style={{ width }}>
      <span className="mr-0.5">{getDirectionSymbol(value)}</span>
      {formatPercent(value)}
    </div>
  );
}
