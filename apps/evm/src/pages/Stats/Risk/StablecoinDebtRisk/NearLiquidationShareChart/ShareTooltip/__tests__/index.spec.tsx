import { screen } from '@testing-library/react';

import { PLACEHOLDER_KEY } from 'constants/placeholders';
import en from 'libs/translations/translations/en.json';
import { renderComponent } from 'testUtils/render';
import { ShareTooltip } from '..';

const row = {
  marketAddress: '0x6d6F697e34145Bb95c54E77482d97cc261Dc237E',
  label: 'XVS',
  stablecoinDebtUsdCents: '100000',
  stablecoinDebtDollars: 1000,
  nearLiquidationUsdCents: '25000',
  nearLiquidationShare: 0.25,
  withinTenPercentDropUsdCents: '40000',
};

describe('ShareTooltip', () => {
  it('shows the stablecoin debt within a 10% drop', () => {
    renderComponent(<ShareTooltip active payload={[{ payload: row }]} />);

    expect(
      screen.getByText(en.statsPage.risk.stablecoinDebtRisk.withinTenPercentOfLiquidationDebt),
    ).toBeInTheDocument();
    expect(screen.getByText('$400')).toBeInTheDocument();
  });

  it('shows a placeholder when the figure is missing', () => {
    renderComponent(
      <ShareTooltip
        active
        payload={[{ payload: { ...row, withinTenPercentDropUsdCents: null } }]}
      />,
    );

    expect(screen.getByText(PLACEHOLDER_KEY)).toBeInTheDocument();
  });
});
