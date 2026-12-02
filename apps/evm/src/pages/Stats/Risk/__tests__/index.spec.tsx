import { screen } from '@testing-library/react';

import { renderComponent } from 'testUtils/render';
import { Risk } from '..';

vi.mock('../CollateralAtRiskSection', () => ({
  CollateralAtRiskSection: () => <div data-testid="collateral-at-risk-section" />,
}));

vi.mock('../StablecoinDebtRisk', () => ({
  StablecoinDebtRisk: () => <div data-testid="stablecoin-debt-risk" />,
}));

vi.mock('../DrawdownCalculator', () => ({
  DrawdownCalculator: () => <div data-testid="drawdown-calculator" />,
}));

describe('pages/Stats/Risk', () => {
  it('renders every section', () => {
    renderComponent(<Risk />);

    expect(screen.getByTestId('collateral-at-risk-section')).toBeInTheDocument();
    expect(screen.getByTestId('stablecoin-debt-risk')).toBeInTheDocument();
    expect(screen.getByTestId('drawdown-calculator')).toBeInTheDocument();
  });
});
