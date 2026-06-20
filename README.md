# Crypto Market Sensemaking

A real-time cryptocurrency market overview tool with dense data presentation, live pulse monitoring, and inline sparkline visualizations.

## Getting Started

```bash
npm install
npm run dev
```

The app runs on `http://localhost:5173` and proxies CoinGecko API requests through Vite's dev server to avoid CORS issues.

## What I Built

This is a purpose-built market monitoring tool designed for quick pattern recognition across the top 100 cryptocurrencies. The interface prioritizes information density and glanceability — every pixel serves a purpose. The market pulse bar at the top gives an immediate read on overall market health (total cap, BTC dominance, gainer/loser ratio), while the virtualized table below enables fast scanning of individual coin performance.

The table embeds 7-day sparklines directly in each row so you can spot chart patterns without navigating away. Sorting is column-based and immediately responsive. Clicking any coin opens a detail slide-over with a full-size price chart, key stats, and metadata — no page navigation required.

The dark terminal aesthetic with monospace data and cyan/red color coding makes positive and negative movements instantly distinguishable. The "LIVE" indicator with an animated dot and last-updated timestamp builds trust in data freshness.

## Data Source

All data comes from the [CoinGecko public API](https://www.coingecko.com/en/api). The app hits:

```
GET /api/coingecko/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&sparkline=true&price_change_percentage=1h,24h,7d
```

Data refreshes every 60 seconds. If CoinGecko returns a 429 (rate limit), the app shows a countdown banner and retries automatically. If the API is completely unreachable, it falls back to 20 realistic mock coin records so the UI remains demonstrable.

## Project Structure

```
src/
  types/coin.ts                TypeScript interfaces for CoinMarket, SortKey, etc.
  utils/formatters.ts          Price, percent, and market cap formatting utilities
  mock/mockData.ts             20 realistic mock coin objects for offline demo
  store/marketStore.ts         Zustand store for search, sort, filter, selected coin
  hooks/useMarketData.ts       TanStack Query hook with 60s refetch and rate limit handling
  components/
    MarketPulseBar.tsx         Top bar with live indicator, total cap, BTC dom, G/L count
    FilterBar.tsx              Search, category filter, sort controls, coin count badge
    StatusBanner.tsx           Error / rate-limit / stale-data banners
    SparklineChart.tsx         Tiny inline Recharts line chart for table rows
    CoinRow.tsx                Single virtualized table row with sparkline
    CoinTable.tsx              Virtualized table with react-window and sticky header
    CoinDetailPanel.tsx        Right slide-over panel with price chart and stats
  App.tsx                      Root layout composing all components
  main.tsx                     Entry point with QueryClientProvider
  index.css                    Tailwind imports, theme, animations, scrollbar styles
```

## Known Limitations

- 24h high/low are not available from the /coins/markets endpoint; the detail panel shows em dashes for these fields
- Category filtering uses a hardcoded map of ~17 coin IDs; new or unmapped coins appear under "all"
- The table fetches only the top 100 coins (CoinGecko's per_page limit)
- No WebSocket connection — data refreshes on a 60s polling interval
- CoinGecko free tier has rate limits; sustained heavy usage may hit 429s
