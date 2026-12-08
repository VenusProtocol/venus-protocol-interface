import { screen } from '@testing-library/react';

import { renderComponent } from 'testUtils/render';
import { Collateral } from '..';

vi.mock('../../DebtByAssetChart', () => ({
  DebtByAssetChart: ({ side }: { side: string }) => (
    <div data-testid={`debt-by-asset-chart-${side}`} />
  ),
}));

vi.mock('../../CollateralDebtPairsTable', () => ({
  CollateralDebtPairsTable: () => <div data-testid="collateral-debt-pairs-table" />,
}));

vi.mock('../DebtSpotlight', () => ({
  DebtSpotlight: () => <div data-testid="debt-spotlight" />,
}));

vi.mock('../CollateralDeepDive', () => ({
  CollateralDeepDive: () => <div data-testid="collateral-deep-dive" />,
}));

describe('pages/Stats/Collateral', () => {
  it('renders every section', () => {
    renderComponent(<Collateral />);

    expect(screen.getByTestId('debt-by-asset-chart-borrowed')).toBeInTheDocument();
    expect(screen.getByTestId('debt-by-asset-chart-collateral')).toBeInTheDocument();
    expect(screen.getByTestId('collateral-debt-pairs-table')).toBeInTheDocument();
    expect(screen.getByTestId('debt-spotlight')).toBeInTheDocument();
    expect(screen.getByTestId('collateral-deep-dive')).toBeInTheDocument();
  });
});
