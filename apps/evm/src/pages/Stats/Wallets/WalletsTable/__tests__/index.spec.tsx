import { waitFor } from '@testing-library/react';
import type { Mock } from 'vitest';

import { getRiskDashboardWallets } from 'clients/api';
import { renderComponent } from 'testUtils/render';
import { WalletsTable } from '..';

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
});
