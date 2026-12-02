import { screen } from '@testing-library/react';

import { renderComponent } from 'testUtils/render';
import { Rates } from '..';

vi.mock('../RatesApyChart', () => ({
  RatesApyChart: ({ metric }: { metric: string }) => (
    <div data-testid={`rates-apy-chart-${metric}`} />
  ),
}));

vi.mock('../AssetRatesChart', () => ({
  AssetRatesChart: () => <div data-testid="asset-rates-chart" />,
}));

vi.mock('../StablecoinRatesChart', () => ({
  StablecoinRatesChart: () => <div data-testid="stablecoin-rates-chart" />,
}));

vi.mock('../StablecoinDominanceChart', () => ({
  StablecoinDominanceChart: ({ metric }: { metric: string }) => (
    <div data-testid={`stablecoin-dominance-chart-${metric}`} />
  ),
}));

vi.mock('../StablecoinTotalsChart', () => ({
  StablecoinTotalsChart: () => <div data-testid="stablecoin-totals-chart" />,
}));

describe('pages/Stats/Rates', () => {
  it('renders every section', () => {
    renderComponent(<Rates />);

    expect(screen.getByTestId('rates-apy-chart-supply')).toBeInTheDocument();
    expect(screen.getByTestId('rates-apy-chart-borrows')).toBeInTheDocument();
    expect(screen.getByTestId('asset-rates-chart')).toBeInTheDocument();
    expect(screen.getByTestId('stablecoin-rates-chart')).toBeInTheDocument();
    expect(screen.getByTestId('stablecoin-dominance-chart-supply')).toBeInTheDocument();
    expect(screen.getByTestId('stablecoin-dominance-chart-borrows')).toBeInTheDocument();
    expect(screen.getByTestId('stablecoin-totals-chart')).toBeInTheDocument();
  });
});
