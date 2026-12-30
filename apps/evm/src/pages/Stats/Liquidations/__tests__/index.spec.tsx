import { fireEvent, screen } from '@testing-library/react';

import en from 'libs/translations/translations/en.json';
import { renderComponent } from 'testUtils/render';
import { Liquidations } from '..';

const renderPeriodDays = (periodDays?: number) => `${periodDays ?? 'all'}`;

vi.mock('../LiquidationsKpis', () => ({
  LiquidationsKpis: ({ periodDays }: { periodDays?: number }) => (
    <div data-testid="liquidations-kpis" data-period-days={renderPeriodDays(periodDays)} />
  ),
}));

vi.mock('../LiquidationsDailyChart', () => ({
  LiquidationsDailyChart: ({
    periodDays,
    interval,
  }: { periodDays?: number; interval?: string }) => (
    <div
      data-testid="liquidations-daily-chart"
      data-period-days={renderPeriodDays(periodDays)}
      data-interval={interval}
    />
  ),
}));

vi.mock('../LiquidationsDistributionChart', () => ({
  LiquidationsDistributionChart: ({ periodDays, by }: { periodDays?: number; by: string }) => (
    <div
      data-testid={`liquidations-distribution-chart-${by}`}
      data-period-days={renderPeriodDays(periodDays)}
    />
  ),
}));

vi.mock('../LiquidatorsLeaderboard', () => ({
  LiquidatorsLeaderboard: ({ periodDays }: { periodDays?: number }) => (
    <div data-testid="liquidators-leaderboard" data-period-days={renderPeriodDays(periodDays)} />
  ),
}));

vi.mock('../LiquidationEventsTable', () => ({
  LiquidationEventsTable: ({
    periodDays,
    currentPage,
    onPageChange,
  }: {
    periodDays?: number;
    currentPage: number;
    onPageChange: (pageIndex: number) => void;
  }) => (
    <div data-testid="liquidation-events-table" data-period-days={renderPeriodDays(periodDays)}>
      <span data-testid="liquidation-events-page">{currentPage}</span>
      <button type="button" onClick={() => onPageChange(2)}>
        next page
      </button>
    </div>
  ),
}));

const SECTION_TEST_IDS = [
  'liquidations-kpis',
  'liquidations-daily-chart',
  'liquidations-distribution-chart-collateral',
  'liquidations-distribution-chart-debt',
  'liquidators-leaderboard',
  'liquidation-events-table',
];

const expectPeriodInEverySection = (expectedPeriodDays: string) =>
  SECTION_TEST_IDS.forEach(testId =>
    expect(screen.getByTestId(testId)).toHaveAttribute('data-period-days', expectedPeriodDays),
  );

describe('pages/Stats/Liquidations', () => {
  it('renders every section with the 30d period by default', () => {
    renderComponent(<Liquidations />);

    expectPeriodInEverySection('30');
  });

  it.each([
    ['24H', 1],
    ['7D', 7],
    ['30D', 30],
  ])('passes the length of the %s period to every section', (periodLabel, days) => {
    renderComponent(<Liquidations />);

    fireEvent.click(screen.getByText(periodLabel));

    expectPeriodInEverySection(`${days}`);
  });

  it('groups the activity chart by four hours only for the 24h period', () => {
    renderComponent(<Liquidations />);

    fireEvent.click(screen.getByText('24H'));
    expect(screen.getByTestId('liquidations-daily-chart')).toHaveAttribute('data-interval', '4h');

    fireEvent.click(screen.getByText('7D'));
    expect(screen.getByTestId('liquidations-daily-chart')).not.toHaveAttribute('data-interval');
  });

  it('passes no period length for the whole history', () => {
    renderComponent(<Liquidations />);

    fireEvent.click(screen.getByText(en.statsPage.liquidations.period.all));

    expectPeriodInEverySection('all');
  });

  it('goes back to the first page of events when the period changes', () => {
    renderComponent(<Liquidations />);

    fireEvent.click(screen.getByText('next page'));
    expect(screen.getByTestId('liquidation-events-page')).toHaveTextContent('2');

    fireEvent.click(screen.getByText('7D'));
    expect(screen.getByTestId('liquidation-events-page')).toHaveTextContent('0');
  });
});
