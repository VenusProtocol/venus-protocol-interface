import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import type { Mock } from 'vitest';

import { legacyCorePool } from '__mocks__/models/pools';
import {
  riskDashboardSpokeMarket,
  riskDashboardXvsMarket,
} from '__mocks__/models/riskDashboardMarkets';
import { xvs } from '__mocks__/models/tokens';
import { vXvs } from '__mocks__/models/vTokens';
import { getRiskDashboardMarkets, useGetPool } from 'clients/api';
import { t } from 'libs/translations';
import en from 'libs/translations/translations/en.json';
import { renderComponent } from 'testUtils/render';
import { MarketsTable } from '..';

vi.mock('../../useGetTokenByMarketAddress', () => ({
  useGetTokenByMarketAddress: () => (marketAddress: string) =>
    marketAddress === vXvs.address ? xvs : undefined,
}));

const renderTable = async () => {
  (getRiskDashboardMarkets as Mock).mockResolvedValue({
    chainId: '97',
    asOf: null,
    markets: [riskDashboardXvsMarket, riskDashboardSpokeMarket],
  });

  renderComponent(<MarketsTable />);

  await waitFor(() =>
    expect(screen.getByText(en.statsPage.marketsTable.activeMarkets)).toBeInTheDocument(),
  );
};

const getCellByColumnLabel = (columnLabel: string) => {
  const table = screen.getAllByRole('table')[0];
  const columnIndex = within(table)
    .getAllByRole('columnheader')
    .findIndex(header => header.textContent?.includes(columnLabel));
  const [, firstRow] = within(table).getAllByRole('row');

  return within(firstRow).getAllByRole('cell')[columnIndex];
};

describe('MarketsTable', () => {
  it('shows the older time of the market and the risk figures', async () => {
    (getRiskDashboardMarkets as Mock).mockResolvedValue({
      chainId: '97',
      asOf: { blockNumber: '2', blockTimestamp: '2026-11-30T07:30:00.000Z' },
      riskAsOf: { blockNumber: '1', blockTimestamp: '2026-11-30T06:00:00.000Z' },
      markets: [riskDashboardXvsMarket],
    });

    renderComponent(<MarketsTable />);

    expect(
      await screen.findByText(
        t('statsPage.updatedAt', { date: new Date('2026-11-30T06:00:00.000Z') }),
      ),
    ).toBeInTheDocument();
  });

  it('shows the active market count', async () => {
    await renderTable();

    const activeMarketsCell = screen
      .getByText(en.statsPage.marketsTable.activeMarkets)
      .closest('div')?.parentElement as HTMLElement;
    expect(within(activeMarketsCell).getByText('1')).toBeInTheDocument();
  });

  it('hides the spoke markets', async () => {
    await renderTable();

    expect(screen.queryByText(riskDashboardSpokeMarket.marketAddress)).not.toBeInTheDocument();
  });

  it('shows the supplier and borrower counts of the core pool with thousands separators', async () => {
    (useGetPool as Mock).mockImplementation(() => ({
      isLoading: false,
      data: {
        pool: {
          ...legacyCorePool,
          assets: legacyCorePool.assets.map(asset => ({
            ...asset,
            supplierCount: 46022,
            borrowerCount: 13167,
          })),
        },
      },
    }));

    await renderTable();

    expect(getCellByColumnLabel(en.statsPage.marketsTable.columns.suppliers).textContent).toBe(
      '46,022',
    );
    expect(getCellByColumnLabel(en.statsPage.marketsTable.columns.borrowers).textContent).toBe(
      '13,167',
    );
  });

  it('shows $0 for a cap of 0', async () => {
    await renderTable();

    expect(getCellByColumnLabel(en.statsPage.marketsTable.columns.supplyCap).textContent).toBe(
      '$12.5K',
    );
    expect(getCellByColumnLabel(en.statsPage.marketsTable.columns.borrowCap).textContent).toBe(
      '$0',
    );
  });

  it('colors the utilization and the cap filled by risk level', async () => {
    await renderTable();

    expect(screen.getAllByText('90%')[0]).toHaveClass('text-danger');
    expect(screen.getAllByText('80%')[0]).toHaveClass('text-warning');
  });

  it('shows a message when no market matches the search', async () => {
    await renderTable();

    fireEvent.change(screen.getByPlaceholderText(en.statsPage.marketsTable.searchPlaceholder), {
      target: { value: 'no such market' },
    });

    expect(screen.getByText(en.statsPage.marketsTable.noMatch)).toBeInTheDocument();
  });

  it('keeps the markets whose symbol matches the search, ignoring case and spaces', async () => {
    await renderTable();

    fireEvent.change(screen.getByPlaceholderText(en.statsPage.marketsTable.searchPlaceholder), {
      target: { value: ' xV ' },
    });

    expect(screen.getAllByText('XVS').length).toBeGreaterThan(0);
    expect(screen.queryByText(en.statsPage.marketsTable.noMatch)).not.toBeInTheDocument();
  });
});
