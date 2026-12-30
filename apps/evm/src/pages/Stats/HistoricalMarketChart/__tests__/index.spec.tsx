import { screen, waitFor } from '@testing-library/react';
import type { Mock } from 'vitest';

import { getRiskDashboardMarketSnapshots, useGetRiskDashboardMarketSnapshots } from 'clients/api';
import { t } from 'libs/translations';
import en from 'libs/translations/translations/en.json';
import { renderComponent } from 'testUtils/render';
import { HistoricalMarketChart } from '..';

vi.mock('../../useMarketColors', () => ({
  useMarketColors: () => ({ colorByMarket: {} }),
}));

const yearSnapshots = {
  chainId: '56',
  kind: 'year',
  series: [
    {
      blockNumber: '0',
      blockTimestamp: '2026-01-30T00:00:00.000Z',
      totalSupplyUsdCents: '100000',
      totalBorrowsUsdCents: '0',
      totalLiquidityUsdCents: '100000',
      byMarket: [
        {
          marketAddress: '0x00000000000000000000000000000000000000aa',
          supplyUsdCents: '100000',
          borrowsUsdCents: '0',
          liquidityUsdCents: '100000',
          isLiquidityHubShareMarket: false,
        },
      ],
    },
    {
      blockNumber: '1',
      blockTimestamp: '2026-01-31T00:00:00.000Z',
      totalSupplyUsdCents: '100000',
      totalBorrowsUsdCents: '0',
      totalLiquidityUsdCents: '100000',
      byMarket: [
        {
          marketAddress: '0x00000000000000000000000000000000000000aa',
          supplyUsdCents: '100000',
          borrowsUsdCents: '0',
          liquidityUsdCents: '100000',
          isLiquidityHubShareMarket: false,
        },
      ],
    },
  ],
};

describe('HistoricalMarketChart', () => {
  it('shows the current breakdown in the total view', async () => {
    (getRiskDashboardMarketSnapshots as Mock).mockResolvedValue(yearSnapshots);

    renderComponent(
      <HistoricalMarketChart metric="supply" view="total" marketCount={10} days={365} />,
    );

    expect(screen.getByText(en.statsPage.historicalMarketChart.supply.title)).toBeInTheDocument();
    await waitFor(() =>
      expect(
        screen.getByText(
          t('statsPage.supplyBorrows.currentBreakdown', {
            date: new Date(yearSnapshots.series[1].blockTimestamp),
          }),
        ),
      ).toBeInTheDocument(),
    );
  });

  it('hides the current breakdown in the by-asset view', async () => {
    (getRiskDashboardMarketSnapshots as Mock).mockResolvedValue(yearSnapshots);

    renderComponent(
      <HistoricalMarketChart metric="supply" view="byAsset" marketCount={10} days={365} />,
    );

    await waitFor(() =>
      expect(
        (useGetRiskDashboardMarketSnapshots as Mock).mock.results.at(-1)?.value.data,
      ).toBeDefined(),
    );
    expect(
      screen.queryByText(
        t('statsPage.supplyBorrows.currentBreakdown', {
          date: new Date(yearSnapshots.series[1].blockTimestamp),
        }),
      ),
    ).not.toBeInTheDocument();
  });

  it('shows the unavailable state when the request fails', async () => {
    (getRiskDashboardMarketSnapshots as Mock).mockRejectedValue(new Error('fake error'));

    renderComponent(
      <HistoricalMarketChart metric="borrows" view="total" marketCount={10} days={365} />,
    );

    await waitFor(() =>
      expect(
        screen.getByText(en.statsPage.historicalMarketChart.borrows.unavailable),
      ).toBeInTheDocument(),
    );
  });
});
