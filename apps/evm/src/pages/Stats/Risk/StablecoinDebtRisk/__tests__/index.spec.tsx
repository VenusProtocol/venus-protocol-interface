import { screen, waitFor } from '@testing-library/react';
import type { Mock } from 'vitest';

import { getRiskDashboardCollateralAttribution } from 'clients/api';
import en from 'libs/translations/translations/en.json';
import { renderComponent } from 'testUtils/render';
import { StablecoinDebtRisk } from '..';

vi.mock('../../../useGetTokenByMarketAddress', () => ({
  useGetTokenByMarketAddress: () => () => undefined,
}));

vi.mock('../../../useMarketColors', () => ({
  useMarketColors: () => ({ colorByMarket: {} }),
}));

describe('StablecoinDebtRisk', () => {
  it('shows the empty state while the API has no stablecoin fields', async () => {
    (getRiskDashboardCollateralAttribution as Mock).mockResolvedValue({
      chainId: '56',
      asOf: { blockNumber: '136574548', blockTimestamp: '2026-11-30T07:30:00.000Z' },
      totalAttributedDebtUsdCents: '5000',
      pairs: [],
      debtMarkets: [],
      collateralMarkets: [
        {
          marketAddress: '0x6d6F697e34145Bb95c54E77482d97cc261Dc237E',
          attributedDebtUsdCents: '5000',
        },
      ],
    });

    renderComponent(<StablecoinDebtRisk />);

    await waitFor(() =>
      expect(screen.getByText(en.statsPage.risk.stablecoinDebtRisk.noData)).toBeInTheDocument(),
    );
  });

  it('shows both charts when the API has the stablecoin fields', async () => {
    (getRiskDashboardCollateralAttribution as Mock).mockResolvedValue({
      chainId: '56',
      asOf: { blockNumber: '136574548', blockTimestamp: '2026-11-30T07:30:00.000Z' },
      totalAttributedDebtUsdCents: '5000',
      pairs: [],
      debtMarkets: [],
      collateralMarkets: [
        {
          marketAddress: '0x6d6F697e34145Bb95c54E77482d97cc261Dc237E',
          attributedDebtUsdCents: '5000',
          stablecoinDebtUsdCents: '1000',
          stablecoinDebtNearLiquidationUsdCents: '100',
        },
      ],
    });

    renderComponent(<StablecoinDebtRisk />);

    await waitFor(() =>
      expect(
        screen.getByText(en.statsPage.risk.stablecoinDebtRisk.nearLiquidationShareTitle),
      ).toBeInTheDocument(),
    );
    expect(screen.getByText(en.statsPage.risk.stablecoinDebtRisk.donutTitle)).toBeInTheDocument();
    expect(screen.queryByText(en.statsPage.risk.stablecoinDebtRisk.noData)).not.toBeInTheDocument();
  });
});
