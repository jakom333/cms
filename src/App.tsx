import MarketPulseBar from './components/MarketPulseBar';
import FilterBar from './components/FilterBar';
import StatusBanner from './components/StatusBanner';
import CoinTable from './components/CoinTable';
import CoinDetailPanel from './components/CoinDetailPanel';

export default function App() {
  return (
    <div className="h-full min-h-0 flex flex-col bg-deeper text-gray-200 overflow-hidden">
      <MarketPulseBar />
      <FilterBar />
      <StatusBanner />
      <CoinTable />
      <CoinDetailPanel />
    </div>
  );
}
