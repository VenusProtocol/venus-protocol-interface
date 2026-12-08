import { screen, waitFor } from '@testing-library/react';
import type { Mock } from 'vitest';

import { getRiskDashboardWallets } from 'clients/api';
import en from 'libs/translations/translations/en.json';
import { renderComponent } from 'testUtils/render';
import { WalletsTable } from '..';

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
});
