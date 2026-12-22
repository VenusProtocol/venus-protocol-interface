import { fireEvent, screen } from '@testing-library/react';

import en from 'libs/translations/translations/en.json';
import { renderComponent } from 'testUtils/render';
import { SupplyBorrowsSection } from '..';

vi.mock('../../HistoricalMarketChart', () => ({
  HistoricalMarketChart: ({
    metric,
    view,
    marketCount,
    days,
  }: {
    metric: string;
    view: string;
    marketCount: number;
    days: number;
  }) => <div data-testid={`chart-${metric}`}>{`${view}-${marketCount}-${days}`}</div>,
}));

describe('SupplyBorrowsSection', () => {
  it('starts on the total view of the top 10 markets over one year', () => {
    renderComponent(<SupplyBorrowsSection />);

    expect(screen.getByText(en.statsPage.supplyBorrows.title)).toBeInTheDocument();
    expect(screen.getByTestId('chart-supply')).toHaveTextContent('total-10-365');
    expect(screen.getByTestId('chart-borrows')).toHaveTextContent('total-10-365');
  });

  it('passes the selected view, market count and period to both charts', () => {
    renderComponent(<SupplyBorrowsSection />);

    fireEvent.click(screen.getByText(en.statsPage.supplyBorrows.views.byAsset));
    fireEvent.click(screen.getByText('Top 20'));
    fireEvent.click(screen.getByText(en.statsPage.historyPeriod['30d']));

    expect(screen.getByTestId('chart-supply')).toHaveTextContent('byAsset-20-30');
    expect(screen.getByTestId('chart-borrows')).toHaveTextContent('byAsset-20-30');
  });
});
