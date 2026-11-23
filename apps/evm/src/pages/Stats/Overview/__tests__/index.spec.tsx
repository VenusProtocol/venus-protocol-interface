import { screen } from '@testing-library/react';

import { renderComponent } from 'testUtils/render';
import { Overview } from '..';

vi.mock('../../MarketKpis', () => ({
  MarketKpis: () => <div data-testid="market-kpis" />,
}));

vi.mock('../../WalletKpis', () => ({
  WalletKpis: () => <div data-testid="wallet-kpis" />,
}));

vi.mock('../../HistoricalMarketChart', () => ({
  HistoricalMarketChart: ({ metric }: { metric: string }) => (
    <div data-testid={`historical-market-chart-${metric}`} />
  ),
}));

vi.mock('../../HistoricalLiquidityChart', () => ({
  HistoricalLiquidityChart: () => <div data-testid="historical-liquidity-chart" />,
}));

vi.mock('../../HistoricalDominanceChart', () => ({
  HistoricalDominanceChart: ({ metric }: { metric: string }) => (
    <div data-testid={`historical-dominance-chart-${metric}`} />
  ),
}));

vi.mock('../../TopWallets', () => ({
  TopWallets: () => <div data-testid="top-wallets" />,
}));

vi.mock('../../TransactionsVolume', () => ({
  TransactionsVolume: () => <div data-testid="transactions-volume" />,
}));

describe('pages/Stats/Overview', () => {
  it('renders every section', () => {
    renderComponent(<Overview />);

    expect(screen.getByTestId('market-kpis')).toBeInTheDocument();
    expect(screen.getByTestId('wallet-kpis')).toBeInTheDocument();
    expect(screen.getByTestId('historical-market-chart-supply')).toBeInTheDocument();
    expect(screen.getByTestId('historical-market-chart-borrows')).toBeInTheDocument();
    expect(screen.getByTestId('historical-liquidity-chart')).toBeInTheDocument();
    expect(screen.getByTestId('historical-dominance-chart-supply')).toBeInTheDocument();
    expect(screen.getByTestId('historical-dominance-chart-borrows')).toBeInTheDocument();
    expect(screen.getByTestId('top-wallets')).toBeInTheDocument();
    expect(screen.getByTestId('transactions-volume')).toBeInTheDocument();
  });
});
