import { screen, waitFor } from '@testing-library/react';
import type { Mock } from 'vitest';

import { getRiskDashboardEModePools, getRiskDashboardWallets } from 'clients/api';
import { PLACEHOLDER_KEY } from 'constants/placeholders';
import en from 'libs/translations/translations/en.json';
import { getTableColumnTexts } from 'testUtils/getTableColumnTexts';
import { renderComponent } from 'testUtils/render';
import { WalletsTable } from '..';
import { formatUsdCents } from '../formatUsdCents';

const searchedAddress = '0x7546966122e636a601a3ea4497d3509f160771d8';

const makeWallet = (address: string, vaiDebtUsdCents: string) => ({
  address,
  totalSupplyUsdCents: '100000',
  totalCollateralUsdCents: '100000',
  totalBorrowUsdCents: '50000',
  vaiDebtUsdCents,
  healthFactorMantissa: '1500000000000000000',
  badDebtUsdCents: '0',
  badDebtStartedAt: null,
  badDebtStartedAtIsFloor: false,
  positions: [],
});

describe('WalletsTable', () => {
  it.each([
    { label: 'all', riskStatus: undefined, orderBy: 'supply' },
    { label: 'at risk', riskStatus: 'at_risk' as const, orderBy: 'supply' },
    { label: 'eligible', riskStatus: 'eligible_for_liquidation' as const, orderBy: 'borrow' },
  ])('sorts the $label wallets by $orderBy by default', async ({ riskStatus, orderBy }) => {
    (getRiskDashboardWallets as Mock).mockResolvedValue({
      chainId: '56',
      asOf: null,
      page: 1,
      limit: 50,
      total: 0,
      wallets: [],
    });

    renderComponent(
      <WalletsTable
        riskStatus={riskStatus}
        accountAddresses={[]}
        marketAddresses={[]}
        suppliedMarketAddresses={[]}
        borrowedMarketAddresses={[]}
        currentPage={0}
        onPageChange={vi.fn()}
      />,
    );

    await waitFor(() =>
      expect(getRiskDashboardWallets).toHaveBeenCalledWith(
        expect.objectContaining({ orderBy, order: 'desc' }),
      ),
    );
  });

  it('shows the VAI debt of each wallet', async () => {
    (getRiskDashboardWallets as Mock).mockResolvedValue({
      chainId: '56',
      asOf: null,
      page: 1,
      limit: 50,
      total: 2,
      wallets: [
        makeWallet('0x7546966122E636A601a3eA4497d3509F160771d8', '12345'),
        makeWallet('0x2A6CB4C9d2fA4d4cB4f05f37a0d6C6D3E5F8a1b2', '0'),
      ],
    });

    renderComponent(
      <WalletsTable
        accountAddresses={[]}
        marketAddresses={[]}
        suppliedMarketAddresses={[]}
        borrowedMarketAddresses={[]}
        currentPage={0}
        onPageChange={vi.fn()}
      />,
    );

    await waitFor(() =>
      expect(screen.getAllByText(en.statsPage.walletsTable.columns.vaiDebt).length).toBeGreaterThan(
        0,
      ),
    );
    expect(screen.getAllByText('$123.45').length).toBeGreaterThan(0);
  });

  it('sends the searched addresses and shows the eMode group, liquidity and shortfall', async () => {
    (getRiskDashboardEModePools as Mock).mockResolvedValue({
      chainId: '56',
      settings: [{ poolId: '1', label: 'Stablecoins' }],
    });
    (getRiskDashboardWallets as Mock).mockResolvedValue({
      chainId: '56',
      asOf: null,
      page: 1,
      limit: 50,
      total: 3,
      wallets: [
        {
          ...makeWallet('0x7546966122E636A601a3eA4497d3509F160771d8', '12345'),
          emodeGroupId: '1',
          liquidityUsdCents: '67890',
          shortfallUsdCents: null,
        },
        {
          ...makeWallet('0x2A6CB4C9d2fA4d4cB4f05f37a0d6C6D3E5F8a1b2', '12345'),
          emodeGroupId: '0',
          liquidityUsdCents: null,
          shortfallUsdCents: '0',
        },
        {
          ...makeWallet('0x0870793286aaDa55D39CE7f82fb2766e8004cF43', '12345'),
          emodeGroupId: '7',
        },
      ],
    });

    renderComponent(
      <WalletsTable
        accountAddresses={[searchedAddress]}
        marketAddresses={[]}
        suppliedMarketAddresses={[]}
        borrowedMarketAddresses={[]}
        currentPage={0}
        onPageChange={vi.fn()}
      />,
    );

    await waitFor(() => expect(screen.getAllByText('Stablecoins').length).toBeGreaterThan(0));
    expect(getRiskDashboardWallets).toHaveBeenCalledWith(
      expect.objectContaining({ accountAddresses: [searchedAddress] }),
    );
    expect(getTableColumnTexts(en.statsPage.walletsTable.columns.eModeGroup)).toEqual([
      'Stablecoins',
      PLACEHOLDER_KEY,
      '7',
    ]);
    expect(getTableColumnTexts(en.statsPage.walletsTable.columns.liquidity)).toEqual([
      formatUsdCents('67890'),
      PLACEHOLDER_KEY,
      PLACEHOLDER_KEY,
    ]);
    expect(getTableColumnTexts(en.statsPage.walletsTable.columns.shortfall)).toEqual([
      PLACEHOLDER_KEY,
      formatUsdCents('0'),
      PLACEHOLDER_KEY,
    ]);
  });

  it('shows the unavailable state when the request fails', async () => {
    (getRiskDashboardWallets as Mock).mockRejectedValue(new Error('fake error'));

    renderComponent(
      <WalletsTable
        accountAddresses={[]}
        marketAddresses={[]}
        suppliedMarketAddresses={[]}
        borrowedMarketAddresses={[]}
        currentPage={0}
        onPageChange={vi.fn()}
      />,
    );

    await waitFor(() =>
      expect(screen.getByText(en.statsPage.walletsTable.unavailable)).toBeInTheDocument(),
    );
  });
});
