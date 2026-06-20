# Design Decisions

## 1. UI Priorities

**Market pulse bar first.** The pulse bar is the first thing a user sees — it answers "is the market up or down right now?" in under a second. Total market cap, BTC dominance, and gainer/loser ratio provide a macro snapshot without scrolling.

**Dense table with inline sparklines over heatmap.** A heatmap would show relative performance visually but loses precision. The table lets you scan exact percentages, sort by any column, and see price trends via sparklines — all in one view. This is a sensemaking tool, not a decorative dashboard.

**Dark terminal aesthetic.** #0D0F14 background with cyan/red accents mirrors professional trading terminals (like Bloomberg Terminal's dark mode). Monospace fonts for numbers ensure aligned decimal places, making columnar comparison easy.

## 2. Data Fetching

**TanStack Query** was chosen over raw `useEffect` + `fetch` because it provides:
- Automatic refetch intervals (60s)
- Stale-while-revalidate semantics via `staleTime` (50s means data is fresh for most of the interval)
- Built-in retry with configurable count (2 retries)
- Loading/error state management
- Devtools for debugging

**60s interval with 50s staleTime.** Data doesn't need to be sub-second accurate for a sensemaking tool. 60s balances freshness with API rate limit constraints. staleTime=50s means queries don't refetch on mount if data is less than 50s old.

**429 handling.** The free CoinGecko API returns 429 under load. We parse the `Retry-After` header and show a user-facing countdown. This is preferable to silent retry loops that confuse users ("why is nothing loading?").

## 3. Visualization Approach

**Recharts over D3.** Recharts provides composable React components (`<LineChart>`, `<Line>`, `<Tooltip>`) that map directly to data. For sparklines and one detail chart, D3 would be overkill — we don't need custom SVG paths or complex interactions. Recharts' `isAnimationActive` provides the mount animation for free.

**Sparklines in table vs. separate chart area.** Embedding sparklines in table rows gives each coin a visual fingerprint. A trader can spot "that coin with the V-shaped recovery" without knowing its name. Pulling charts to a separate panel would break the scan flow.

## 4. Interaction Model

**Slide-over panel instead of separate page.** Clicking a coin opens a detail panel from the right overlay. This preserves scroll position and table context — the user can dismiss with Escape or click-off and continue scanning. A separate page would lose state and require back-navigation.

**Debounced search (200ms).** Instant search would fire a state update on every keystroke, causing table re-renders. 200ms debounce batches rapid typing into a single update, keeping the UI responsive.

## 5. Performance

**react-window** virtualizes the table body, rendering only visible rows (plus overscan). This is essential for 100 rows with sparkline SVGs — without virtualization, the DOM would contain 100+ Recharts SVG elements.

**Memoized selectors.** `useMemo` in `CoinTable` ensures filtering/sorting runs only when dependencies change, not on every render. The store alone does not trigger re-sorts on unrelated state changes.

**Image lazy loading.** Coin logos use `loading="lazy"` natively. Fallback to first-letter avatar prevents layout shift from broken images.

## 6. What I'd Improve With More Time

- **Heatmap view** — a treemap or grid showing market cap-weighted performance at a glance
- **WebSocket connection** — real-time price updates via a WebSocket proxy to avoid polling
- **Portfolio tracking overlay** — let users input holdings and see P&L against current prices
- **Keyboard navigation** — arrow keys to move between rows, Enter to open detail
- **Responsive column hiding** — on narrow screens, progressively hide less important columns (7d%, volume)
- **Chart interval toggle** — let users switch sparkline range from 7d to 30d or 90d
- **CSV export** — download filtered view as CSV for offline analysis
