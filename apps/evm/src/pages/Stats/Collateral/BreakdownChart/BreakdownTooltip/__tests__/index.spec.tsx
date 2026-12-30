import { screen } from '@testing-library/react';

import en from 'libs/translations/translations/en.json';
import { renderComponent } from 'testUtils/render';
import { BreakdownTooltip } from '..';

const row = {
  marketAddress: '0x882C173bC7Ff3b7786CA16dfeD3DFFfb9Ee7847B',
  label: 'BTCB',
  attributedDebtUsdCents: '150',
  share: 0.25,
};

describe('BreakdownTooltip', () => {
  it('shows the asset, its attributed debt and its share', () => {
    renderComponent(<BreakdownTooltip active payload={[{ payload: row }]} />);

    expect(screen.getByText('BTCB')).toBeInTheDocument();
    expect(screen.getByText('$1.5')).toBeInTheDocument();
    expect(screen.getByText('25%')).toBeInTheDocument();
    expect(screen.getByText(en.statsPage.debtByBorrowedAsset.asset)).toBeInTheDocument();
    expect(
      screen.getByText(en.statsPage.collateralDebtPairs.columns.attributedDebt),
    ).toBeInTheDocument();
    expect(screen.getByText(en.statsPage.collateral.breakdown.share)).toBeInTheDocument();
  });

  it('renders nothing when inactive', () => {
    const { container } = renderComponent(<BreakdownTooltip payload={[{ payload: row }]} />);

    expect(container).toBeEmptyDOMElement();
  });
});
