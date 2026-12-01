import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import type { Mock } from 'vitest';

import { xvs } from '__mocks__/models/tokens';
import { vXvs } from '__mocks__/models/vTokens';
import { getRiskDashboardMarkets } from 'clients/api';
import en from 'libs/translations/translations/en.json';
import { renderComponent } from 'testUtils/render';
import { MarketsTable } from '..';

vi.mock('../../useGetTokenByMarketAddress', () => ({
  useGetTokenByMarketAddress: () => (marketAddress: string) =>
    marketAddress === vXvs.address ? xvs : undefined,
}));

const xvsMarket = {
  marketAddress: vXvs.address,
  underlyingAddress: null,
  vTokenDecimals: 8,
  totalSupplyUsdCents: '1000000',
  totalBorrowsUsdCents: '900000',
  liquidityUsdCents: '100000',
  collateralEnabledUsdCents: '0',
  supplyCapUsdCents: '1250000',
  borrowCapUsdCents: null,
  priceMantissa: '1000000000000000000',
  supplyRatePerBlockMantissa: '0',
  borrowRatePerBlockMantissa: '0',
  collateralFactorMantissa: '0',
  reserveFactorMantissa: '0',
  liquidationThresholdMantissa: '0',
  liquidationIncentiveMantissa: '0',
  topSupplierUsdCents: null,
  topBorrowerUsdCents: null,
  totalDebtAgainstUsdCents: null,
  stablecoinDebtUsdCents: null,
  bnbDebtUsdCents: null,
  otherDebtUsdCents: null,
};

const renderTable = async () => {
  (getRiskDashboardMarkets as Mock).mockResolvedValue({
    chainId: '97',
    asOf: null,
    markets: [xvsMarket],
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
  it('shows the active market count', async () => {
    await renderTable();

    const activeMarketsCell = screen
      .getByText(en.statsPage.marketsTable.activeMarkets)
      .closest('div')?.parentElement as HTMLElement;
    expect(within(activeMarketsCell).getByText('1')).toBeInTheDocument();
  });

  it('shows the supplier and borrower counts of the core pool', async () => {
    await renderTable();

    expect(getCellByColumnLabel(en.statsPage.marketsTable.columns.suppliers).textContent).toBe(
      '100',
    );
    expect(getCellByColumnLabel(en.statsPage.marketsTable.columns.borrowers).textContent).toBe(
      '10',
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
