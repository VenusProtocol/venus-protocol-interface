import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import type { Mock } from 'vitest';

import { legacyCorePool } from '__mocks__/models/pools';
import {
  riskDashboardSpokeMarket,
  riskDashboardXvsMarket,
} from '__mocks__/models/riskDashboardMarkets';
import { xvs } from '__mocks__/models/tokens';
import { vXvs } from '__mocks__/models/vTokens';
import { getRiskDashboardMarkets, useGetPool, useGetSpokePools } from 'clients/api';
import { PLACEHOLDER_KEY } from 'constants/placeholders';
import { t } from 'libs/translations';
import en from 'libs/translations/translations/en.json';
import { renderComponent } from 'testUtils/render';
import { truncateAddress } from 'utilities';
import { MarketsTable } from '..';

vi.mock('../../useGetTokenByMarketAddress', () => ({
  useGetTokenByMarketAddress: () => (marketAddress: string) =>
    [vXvs.address, riskDashboardSpokeMarket.marketAddress].includes(marketAddress)
      ? xvs
      : undefined,
}));

const UNKNOWN_MARKET = {
  ...riskDashboardXvsMarket,
  marketAddress: '0x1234567890AbcdEF1234567890aBcdef12345678',
};

const renderTable = async (markets = [riskDashboardXvsMarket, riskDashboardSpokeMarket]) => {
  (getRiskDashboardMarkets as Mock).mockResolvedValue({
    chainId: '97',
    asOf: null,
    markets,
  });

  renderComponent(<MarketsTable />);

  await waitFor(() =>
    expect(screen.getByText(en.statsPage.marketsTable.activeMarkets)).toBeInTheDocument(),
  );
};

const getCellByColumnLabel = (columnLabel: string, row?: HTMLElement) => {
  const table = screen.getAllByRole('table')[0];
  const columnIndex = within(table)
    .getAllByRole('columnheader')
    .findIndex(header => header.textContent?.includes(columnLabel));
  const [, firstRow] = within(table).getAllByRole('row');

  return within(row ?? firstRow).getAllByRole('cell')[columnIndex];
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

  it('leaves the spoke markets out of the active market count', async () => {
    (useGetSpokePools as Mock).mockImplementation(() => ({
      isLoading: false,
      data: {
        spokePools: [
          {
            name: 'Spoke Pool',
            assets: [
              {
                ...legacyCorePool.assets[0],
                vToken: { address: riskDashboardSpokeMarket.marketAddress, underlyingToken: xvs },
              },
            ],
          },
        ],
      },
    }));

    await renderTable();

    const activeMarketsCell = screen
      .getByText(en.statsPage.marketsTable.activeMarkets)
      .closest('div')?.parentElement as HTMLElement;
    expect(within(activeMarketsCell).getByText('1')).toBeInTheDocument();
  });

  it('shows a spoke market with its token and pool name, and its pool counts', async () => {
    (useGetSpokePools as Mock).mockImplementation(() => ({
      isLoading: false,
      data: {
        spokePools: [
          {
            name: 'Spoke Pool',
            assets: [
              {
                ...legacyCorePool.assets[0],
                vToken: { address: riskDashboardSpokeMarket.marketAddress, underlyingToken: xvs },
                supplierCount: 1234,
                borrowerCount: 56,
              },
            ],
          },
        ],
      },
    }));

    await renderTable();

    const spokeRow = screen.getAllByText('XVS (Spoke Pool)')[0].closest('tr') as HTMLElement;
    expect(within(spokeRow).getByText('1,234')).toBeInTheDocument();
    expect(within(spokeRow).getByText('56')).toBeInTheDocument();
  });

  it('shows a dash when the spoke pool counts are unavailable', async () => {
    (useGetSpokePools as Mock).mockImplementation(() => ({
      isLoading: false,
      data: {
        spokePools: [
          {
            name: 'Spoke Pool',
            assets: [
              {
                ...legacyCorePool.assets[0],
                vToken: { address: riskDashboardSpokeMarket.marketAddress, underlyingToken: xvs },
                supplierCount: 0,
                borrowerCount: 0,
                isParticipantCountUnavailable: true,
              },
            ],
          },
        ],
      },
    }));

    await renderTable();

    const spokeRow = screen.getAllByText('XVS (Spoke Pool)')[0].closest('tr') as HTMLElement;
    const { columns } = en.statsPage.marketsTable;
    expect(getCellByColumnLabel(columns.suppliers, spokeRow).textContent).toBe(PLACEHOLDER_KEY);
    expect(getCellByColumnLabel(columns.borrowers, spokeRow).textContent).toBe(PLACEHOLDER_KEY);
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

    fireEvent.click(screen.getByText(en.noResults.resetFilters));

    expect(screen.queryByText(en.statsPage.marketsTable.noMatch)).not.toBeInTheDocument();
    expect(
      (screen.getByPlaceholderText(en.statsPage.marketsTable.searchPlaceholder) as HTMLInputElement)
        .value,
    ).toBe('');
  });

  it('keeps the markets whose symbol matches the search, ignoring case and spaces', async () => {
    await renderTable();

    fireEvent.change(screen.getByPlaceholderText(en.statsPage.marketsTable.searchPlaceholder), {
      target: { value: ' xV ' },
    });

    expect(screen.getAllByText('XVS').length).toBeGreaterThan(0);
    expect(screen.queryByText(en.statsPage.marketsTable.noMatch)).not.toBeInTheDocument();
  });

  it('finds a market with no known token by its full address', async () => {
    await renderTable([riskDashboardXvsMarket, UNKNOWN_MARKET]);

    fireEvent.change(screen.getByPlaceholderText(en.statsPage.marketsTable.searchPlaceholder), {
      target: { value: UNKNOWN_MARKET.marketAddress.toLowerCase() },
    });

    const table = screen.getAllByRole('table')[0];
    const [, ...dataRows] = within(table).getAllByRole('row');

    expect(dataRows).toHaveLength(1);
    expect(dataRows[0]).toHaveTextContent(truncateAddress(UNKNOWN_MARKET.marketAddress));
  });

  it('does not find a market by a part of its address', async () => {
    await renderTable([riskDashboardXvsMarket, UNKNOWN_MARKET]);

    fireEvent.change(screen.getByPlaceholderText(en.statsPage.marketsTable.searchPlaceholder), {
      target: { value: UNKNOWN_MARKET.marketAddress.toLowerCase().slice(10, 30) },
    });

    expect(screen.getByText(en.statsPage.marketsTable.noMatch)).toBeInTheDocument();
  });
});
