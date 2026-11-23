import { HistoricalDominanceChart } from '../HistoricalDominanceChart';
import { HistoricalLiquidityChart } from '../HistoricalLiquidityChart';
import { HistoricalMarketChart } from '../HistoricalMarketChart';
import { MarketKpis } from '../MarketKpis';
import { StatsSections } from '../StatsSections';
import { TopWallets } from '../TopWallets';
import { TransactionsVolume } from '../TransactionsVolume';
import { WalletKpis } from '../WalletKpis';

export const Overview: React.FC = () => (
  <StatsSections>
    <MarketKpis />
    <WalletKpis />
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <HistoricalMarketChart metric="supply" />
      <HistoricalMarketChart metric="borrows" />
    </div>
    <HistoricalLiquidityChart />
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <HistoricalDominanceChart metric="supply" />
      <HistoricalDominanceChart metric="borrows" />
    </div>
    <TopWallets />
    <TransactionsVolume />
  </StatsSections>
);
