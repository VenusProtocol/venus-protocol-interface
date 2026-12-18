import { fireEvent, screen } from '@testing-library/react';
import type { Mock } from 'vitest';

import { getRiskDashboardTopWallets } from 'clients/api';
import { t } from 'libs/translations';
import { renderComponent } from 'testUtils/render';
import { TopWalletsCard } from '..';

vi.mock('../../TopWalletsTable', () => ({
  TopWalletsTable: ({ limit }: { limit: number }) => <div data-testid="chart">{limit}</div>,
}));

vi.mock('../../TopAccountsTable', () => ({
  TopAccountsTable: ({ limit }: { limit: number }) => <div data-testid="table">{limit}</div>,
}));

describe('TopWalletsCard', () => {
  it('passes the selected wallet count to the chart and the table', () => {
    renderComponent(<TopWalletsCard kind="borrowers" title="Top Borrowers" />);

    expect(screen.getByTestId('chart')).toHaveTextContent('10');
    expect(screen.getByTestId('table')).toHaveTextContent('10');

    fireEvent.click(screen.getByText('Top 50'));

    expect(screen.getByTestId('chart')).toHaveTextContent('50');
    expect(screen.getByTestId('table')).toHaveTextContent('50');
  });

  it('shows the time of the top wallets snapshot', async () => {
    const blockTimestamp = '2026-11-30T07:30:00.000Z';
    (getRiskDashboardTopWallets as Mock).mockResolvedValue({
      chainId: '97',
      kind: 'borrowers',
      asOf: { blockNumber: '1', blockTimestamp },
      wallets: [],
    });

    renderComponent(<TopWalletsCard kind="borrowers" title="Top Borrowers" />);

    expect(
      await screen.findByText(t('statsPage.updatedAt', { date: new Date(blockTimestamp) })),
    ).toBeInTheDocument();
  });
});
