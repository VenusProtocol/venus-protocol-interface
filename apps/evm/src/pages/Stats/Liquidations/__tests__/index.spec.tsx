import { fireEvent, screen } from '@testing-library/react';

import { ONE_DAY_MS } from 'constants/time';
import en from 'libs/translations/translations/en.json';
import { renderComponent } from 'testUtils/render';
import { Liquidations } from '..';

const NOW_MS = Date.UTC(2026, 11, 1);

const renderFromMs = (fromMs?: number) => `${fromMs ?? 'all'}`;

vi.mock('../LiquidationsKpis', () => ({
  LiquidationsKpis: ({ fromMs }: { fromMs?: number }) => (
    <div data-testid="liquidations-kpis">{renderFromMs(fromMs)}</div>
  ),
}));

vi.mock('../LiquidationsDailyChart', () => ({
  LiquidationsDailyChart: ({ fromMs, interval }: { fromMs?: number; interval?: string }) => (
    <div data-testid="liquidations-daily-chart" data-interval={interval}>
      {renderFromMs(fromMs)}
    </div>
  ),
}));

vi.mock('../LiquidationsDistributionChart', () => ({
  LiquidationsDistributionChart: ({ fromMs, by }: { fromMs?: number; by: string }) => (
    <div data-testid={`liquidations-distribution-chart-${by}`}>{renderFromMs(fromMs)}</div>
  ),
}));

vi.mock('../LiquidatorsLeaderboard', () => ({
  LiquidatorsLeaderboard: ({ fromMs }: { fromMs?: number }) => (
    <div data-testid="liquidators-leaderboard">{renderFromMs(fromMs)}</div>
  ),
}));

vi.mock('../LiquidationEventsTable', () => ({
  LiquidationEventsTable: ({
    fromMs,
    currentPage,
    onPageChange,
  }: {
    fromMs?: number;
    currentPage: number;
    onPageChange: (pageIndex: number) => void;
  }) => (
    <div data-testid="liquidation-events-table">
      {renderFromMs(fromMs)}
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

const expectFromMsInEverySection = (expectedText: string) =>
  SECTION_TEST_IDS.forEach(testId =>
    expect(screen.getByTestId(testId)).toHaveTextContent(expectedText),
  );

describe('pages/Stats/Liquidations', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(NOW_MS);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders every section with the 30d period by default', () => {
    renderComponent(<Liquidations />);

    expectFromMsInEverySection(`${NOW_MS - 30 * ONE_DAY_MS}`);
  });

  it.each([
    ['24H', 1],
    ['7D', 7],
    ['30D', 30],
  ])('passes the start of the %s period to every section', (periodLabel, days) => {
    renderComponent(<Liquidations />);

    fireEvent.click(screen.getByText(periodLabel));

    expectFromMsInEverySection(`${NOW_MS - days * ONE_DAY_MS}`);
  });

  it('groups the activity chart by four hours only for the 24h period', () => {
    renderComponent(<Liquidations />);

    fireEvent.click(screen.getByText('24H'));
    expect(screen.getByTestId('liquidations-daily-chart')).toHaveAttribute('data-interval', '4h');

    fireEvent.click(screen.getByText('7D'));
    expect(screen.getByTestId('liquidations-daily-chart')).not.toHaveAttribute('data-interval');
  });

  it('passes no start time for the whole history', () => {
    renderComponent(<Liquidations />);

    fireEvent.click(screen.getByText(en.statsPage.liquidations.period.all));

    expectFromMsInEverySection('all');
  });

  it('goes back to the first page of events when the period changes', () => {
    renderComponent(<Liquidations />);

    fireEvent.click(screen.getByText('next page'));
    expect(screen.getByTestId('liquidation-events-page')).toHaveTextContent('2');

    fireEvent.click(screen.getByText('7D'));
    expect(screen.getByTestId('liquidation-events-page')).toHaveTextContent('0');
  });
});
