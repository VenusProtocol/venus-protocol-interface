import { fireEvent, screen } from '@testing-library/react';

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
});
