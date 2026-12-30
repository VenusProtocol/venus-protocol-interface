import { screen, waitFor } from '@testing-library/react';
import type { Mock } from 'vitest';

import { getRiskDashboardCollateralAttribution } from 'clients/api';
import { t } from 'libs/translations';
import en from 'libs/translations/translations/en.json';
import { renderComponent } from 'testUtils/render';
import { DebtByAssetChart } from '..';

vi.mock('../../useGetTokenByMarketAddress', () => ({
  useGetTokenByMarketAddress: () => () => undefined,
}));

describe('DebtByAssetChart', () => {
  it('shows the empty state when the API has no snapshot yet', async () => {
    (getRiskDashboardCollateralAttribution as Mock).mockResolvedValue({
      chainId: '56',
      asOf: null,
      totalAttributedDebtUsdCents: '0',
      pairs: [],
      debtMarkets: [],
      collateralMarkets: [],
    });

    renderComponent(<DebtByAssetChart side="borrowed" />);

    expect(screen.getByText(en.statsPage.debtByBorrowedAsset.title)).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByText(en.statsPage.debtByBorrowedAsset.noData)).toBeInTheDocument(),
    );
  });

  it('shows the unavailable state when the request fails', async () => {
    (getRiskDashboardCollateralAttribution as Mock).mockRejectedValue(new Error('fake error'));

    renderComponent(<DebtByAssetChart side="borrowed" />);

    await waitFor(() =>
      expect(screen.getByText(en.statsPage.debtByBorrowedAsset.unavailable)).toBeInTheDocument(),
    );
  });

  it('shows the debt of each collateral asset with its own title', async () => {
    (getRiskDashboardCollateralAttribution as Mock).mockResolvedValue({
      chainId: '56',
      asOf: null,
      totalAttributedDebtUsdCents: '0',
      pairs: [],
      debtMarkets: [],
      collateralMarkets: [],
    });

    renderComponent(<DebtByAssetChart side="collateral" />);

    expect(screen.getByText(en.statsPage.debtByCollateralAsset.title)).toBeInTheDocument();
    expect(screen.getByText(en.statsPage.collateral.backedDebtOnly)).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByText(en.statsPage.debtByCollateralAsset.noData)).toBeInTheDocument(),
    );
  });

  it.each([
    { side: 'borrowed' as const, debtMarketCount: 0, collateralMarketCount: 1 },
    { side: 'collateral' as const, debtMarketCount: 1, collateralMarketCount: 0 },
  ])(
    'reads only the markets of the $side side',
    async ({ side, debtMarketCount, collateralMarketCount }) => {
      const market = {
        marketAddress: '0xb7526572FFE56AB9D7489838Bf2E18e3323b441A',
        attributedDebtUsdCents: '1000',
      };
      (getRiskDashboardCollateralAttribution as Mock).mockResolvedValue({
        chainId: '56',
        asOf: null,
        totalAttributedDebtUsdCents: '1000',
        pairs: [],
        debtMarkets: Array(debtMarketCount).fill(market),
        collateralMarkets: Array(collateralMarketCount).fill(market),
      });

      renderComponent(<DebtByAssetChart side={side} />);

      // The other side has data, so the empty state shows only when this side's list is read
      const { noData } =
        side === 'borrowed' ? en.statsPage.debtByBorrowedAsset : en.statsPage.debtByCollateralAsset;
      await waitFor(() => expect(screen.getByText(noData)).toBeInTheDocument());
    },
  );

  it('shows the time of the attribution snapshot', async () => {
    const blockTimestamp = '2026-11-30T07:30:00.000Z';
    (getRiskDashboardCollateralAttribution as Mock).mockResolvedValue({
      chainId: '56',
      asOf: { blockNumber: '1', blockTimestamp },
      totalAttributedDebtUsdCents: '0',
      pairs: [],
      debtMarkets: [],
      collateralMarkets: [],
    });

    renderComponent(<DebtByAssetChart side="borrowed" />);

    expect(
      await screen.findByText(t('statsPage.updatedAt', { date: new Date(blockTimestamp) })),
    ).toBeInTheDocument();
  });
});
