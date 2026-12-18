import { screen } from '@testing-library/react';

import { renderComponent } from 'testUtils/render';
import { Markets } from '..';

vi.mock('../../MarketsTable', () => ({
  MarketsTable: () => <div data-testid="markets-table" />,
}));

vi.mock('../../RiskParametersTable', () => ({
  RiskParametersTable: () => <div data-testid="risk-parameters-table" />,
}));

vi.mock('../../EModeTable', () => ({
  EModeTable: () => <div data-testid="e-mode-table" />,
}));

vi.mock('../../TransactionsVolume', () => ({
  TransactionsVolume: () => <div data-testid="transactions-volume" />,
}));

vi.mock('../../DebtByBorrowedAssetChart', () => ({
  DebtByBorrowedAssetChart: () => <div data-testid="debt-by-borrowed-asset-chart" />,
}));

vi.mock('../../CollateralDebtPairsTable', () => ({
  CollateralDebtPairsTable: () => <div data-testid="collateral-debt-pairs-table" />,
}));

describe('pages/Stats/Markets', () => {
  it('renders every section', () => {
    renderComponent(<Markets />);

    expect(screen.getByTestId('markets-table')).toBeInTheDocument();
    expect(screen.getByTestId('risk-parameters-table')).toBeInTheDocument();
    expect(screen.getByTestId('e-mode-table')).toBeInTheDocument();
    expect(screen.getByTestId('transactions-volume')).toBeInTheDocument();
    expect(screen.getByTestId('debt-by-borrowed-asset-chart')).toBeInTheDocument();
    expect(screen.getByTestId('collateral-debt-pairs-table')).toBeInTheDocument();
  });
});
