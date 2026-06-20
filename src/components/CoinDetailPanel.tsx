import { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { useMarketData } from '../hooks/useMarketData';
import { useMarketStore } from '../store/marketStore';
import {
  formatPrice,
  formatMarketCap,
  formatVolume,
  formatPercent,
  getChangeColor,
  getDirectionSymbol,
} from '../utils/formatters';

export default function CoinDetailPanel() {
  const { data, dataUpdatedAt } = useMarketData();
  const { selectedCoinId, clearSelectedCoin } = useMarketStore();
  const [timeAgo, setTimeAgo] = useState('');

  useEffect(() => {
    if (!dataUpdatedAt) return;
    const tick = () => {
      const seconds = Math.floor((Date.now() - dataUpdatedAt) / 1000);
      setTimeAgo(seconds < 60 ? `${seconds}s ago` : `${Math.floor(seconds / 60)}m ago`);
    };
    tick();
    const id = setInterval(tick, 5000);
    return () => clearInterval(id);
  }, [dataUpdatedAt]);

  const coin = data?.find((c) => c.id === selectedCoinId) ?? null;

  useEffect(() => {
    if (!selectedCoinId) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') clearSelectedCoin();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [selectedCoinId, clearSelectedCoin]);

  if (!selectedCoinId) return null;

  const sparklinePrices = coin?.sparkline_in_7d?.price ?? [];
  const chartData = sparklinePrices.map((p) => ({ v: p }));
  const positive = chartData.length > 1
    ? chartData[chartData.length - 1].v >= chartData[0].v
    : true;

  return (
    <>
      <div
        className="fixed inset-0 bg-black/40 z-40 transition-opacity"
        onClick={clearSelectedCoin}
      />
      <div className="fixed top-0 right-0 h-full w-[380px] max-w-full bg-surface border-l border-white/10 z-50 shadow-2xl translate-x-0 transition-transform duration-300 overflow-y-auto">
        <div className="p-5">
          <button
            onClick={clearSelectedCoin}
            className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-200 transition-colors text-lg"
          >
            ✕
          </button>

          {coin ? (
            <>
              <div className="flex items-center gap-3 mb-4">
                {coin.image ? (
                  <img src={coin.image} alt={coin.name} width={36} height={36} className="rounded-full" />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-surface-light flex items-center justify-center text-lg font-bold text-gray-400">
                    {coin.symbol.charAt(0).toUpperCase()}
                  </div>
                )}
                <div>
                  <h2 className="text-lg font-semibold text-gray-100">{coin.name}</h2>
                  <span className="text-sm text-gray-500 font-mono-data uppercase">{coin.symbol}</span>
                </div>
                <span className="ml-auto px-2 py-0.5 text-xs font-mono-data bg-surface-light text-gray-400 rounded">
                  #{coin.market_cap_rank}
                </span>
              </div>

              <div className="mb-1">
                <span className="text-3xl font-mono-data font-medium text-gray-100">
                  {formatPrice(coin.current_price)}
                </span>
              </div>
              <div className={`text-lg font-mono-data mb-5 ${getChangeColor(coin.price_change_percentage_24h_in_currency)}`}>
                <span>{getDirectionSymbol(coin.price_change_percentage_24h_in_currency)}</span>{' '}
                {formatPercent(coin.price_change_percentage_24h_in_currency)} (24h)
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <StatBox label="Market Cap" value={formatMarketCap(coin.market_cap)} />
                <StatBox label="Volume (24h)" value={formatVolume(coin.total_volume)} />
                <StatBox
                  label="Circulating Supply"
                  value={(coin.circulating_supply ?? 0).toLocaleString('en-US', { maximumFractionDigits: 0 })}
                />
                <StatBox label="24h High / Low" value={'\u2014 / \u2014'} dim />
              </div>

              <div className="mb-4">
                <h3 className="text-xs text-gray-500 uppercase tracking-wider mb-2 font-sans">7-Day Price</h3>
                <div className="bg-deeper rounded-lg p-2">
                  {chartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={180}>
                      <LineChart data={chartData}>
                        <XAxis dataKey="v" hide />
                        <YAxis
                          domain={['dataMin', 'dataMax']}
                          hide
                        />
                        <Tooltip
                          contentStyle={{
                            background: '#1E2330',
                            border: '1px solid rgba(255,255,255,0.1)',
                            borderRadius: '4px',
                            fontSize: '12px',
                            fontFamily: 'JetBrains Mono, monospace',
                            color: '#e2e8f0',
                          }}
                          formatter={(value) => [formatPrice(value as number), 'Price']}
                          labelFormatter={() => ''}
                        />
                        <Line
                          type="monotone"
                          dataKey="v"
                          stroke={positive ? '#00E5FF' : '#FF4444'}
                          strokeWidth={2}
                          dot={false}
                          isAnimationActive
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-[180px] skeleton-shimmer" />
                  )}
                </div>
              </div>

              <p className="text-xs text-gray-600 mt-6">
                Data from CoinGecko · Updated {timeAgo || '...'}
              </p>
            </>
          ) : (
            <div className="flex items-center justify-center h-48 text-gray-500 text-sm">
              Coin not found
            </div>
          )}
        </div>
      </div>
    </>
  );
}

function StatBox({
  label,
  value,
  dim,
}: {
  label: string;
  value: string;
  dim?: boolean;
}) {
  return (
    <div className="bg-deeper rounded p-3">
      <div className="text-xs text-gray-500 mb-1 font-sans">{label}</div>
      <div className={`text-sm font-mono-data ${dim ? 'text-gray-600' : 'text-gray-200'}`}>
        {value}
      </div>
    </div>
  );
}
