import { screen, waitFor } from '@testing-library/react';
import type { Mock } from 'vitest';

import {
  getRiskDashboardMarketAggregates,
  getRiskDashboardMarketSnapshots,
  useGetRiskDashboardMarketSnapshots,
} from 'clients/api';
import { t } from 'libs/translations';
import en from 'libs/translations/translations/en.json';
import { renderComponent } from 'testUtils/render';
import { MarketKpis } from '..';

const aggregates = {
  chainId: '56',
  asOf: { blockNumber: '2', blockTimestamp: '2026-01-31T00:00:00.000Z' },
  totalSupplyUsdCents: '80000',
  totalBorrowsUsdCents: '30000',
  liquidityUsdCents: '50000',
  utilization: 0.375,
};

const monthSnapshots = {
  chainId: '56',
  kind: 'month',
  series: [
    {
      blockNumber: '1',
      blockTimestamp: '2026-01-01T00:00:00.000Z',
      totalSupplyUsdCents: '100000',
      totalBorrowsUsdCents: '25000',
      // Lower than supply minus borrows, as when a market has bad debt
      totalLiquidityUsdCents: '60000',
      byMarket: [],
    },
    {
      blockNumber: '2',
      blockTimestamp: '2026-01-31T00:00:00.000Z',
      totalSupplyUsdCents: '80000',
      totalBorrowsUsdCents: '30000',
      totalLiquidityUsdCents: '50000',
      byMarket: [],
    },
  ],
};

describe('MarketKpis', () => {
  it('shows the time of the market snapshot', async () => {
    (getRiskDashboardMarketAggregates as Mock).mockResolvedValue(aggregates);
    (getRiskDashboardMarketSnapshots as Mock).mockResolvedValue(monthSnapshots);

    renderComponent(<MarketKpis />);

    expect(
      await screen.findByText(
        t('statsPage.updatedAt', { date: new Date(aggregates.asOf.blockTimestamp) }),
      ),
    ).toBeInTheDocument();
  });

  it('shows the change since the first point of the month series', async () => {
    (getRiskDashboardMarketAggregates as Mock).mockResolvedValue(aggregates);
    (getRiskDashboardMarketSnapshots as Mock).mockResolvedValue(monthSnapshots);

    renderComponent(<MarketKpis />);

    await waitFor(() => expect(screen.getByText('-20%')).toBeInTheDocument());
    expect(screen.getByText('+20%')).toBeInTheDocument();
    expect(screen.getByText('-16.66%')).toBeInTheDocument();
    expect(screen.getAllByText(en.statsPage.marketKpis.vsLastMonth)).toHaveLength(3);
  });

  it('shows the values without change when the month series is unavailable', async () => {
    (getRiskDashboardMarketAggregates as Mock).mockResolvedValue(aggregates);
    (getRiskDashboardMarketSnapshots as Mock).mockRejectedValue(new Error('fake error'));

    renderComponent(<MarketKpis />);

    await waitFor(() =>
      expect((useGetRiskDashboardMarketSnapshots as Mock).mock.results.at(-1)?.value.isError).toBe(
        true,
      ),
    );
    expect(screen.getByText(en.statsPage.marketKpis.totalSupply)).toBeInTheDocument();
    expect(screen.queryByText(en.statsPage.marketKpis.vsLastMonth)).not.toBeInTheDocument();
  });
});
