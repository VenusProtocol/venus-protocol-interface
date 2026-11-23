import { fireEvent, screen } from '@testing-library/react';

import { renderComponent } from 'testUtils/render';
import { Liquidations } from '..';

vi.mock('../LiquidationsKpis', () => ({
  LiquidationsKpis: ({ days }: { days: number }) => (
    <div data-testid="liquidations-kpis">{days}</div>
  ),
}));

vi.mock('../LiquidationsDailyChart', () => ({
  LiquidationsDailyChart: ({ days }: { days: number }) => (
    <div data-testid="liquidations-daily-chart">{days}</div>
  ),
}));

vi.mock('../LiquidationsDistributionChart', () => ({
  LiquidationsDistributionChart: ({ days, by }: { days: number; by: string }) => (
    <div data-testid={`liquidations-distribution-chart-${by}`}>{days}</div>
  ),
}));

const SECTION_TEST_IDS = [
  'liquidations-kpis',
  'liquidations-daily-chart',
  'liquidations-distribution-chart-collateral',
  'liquidations-distribution-chart-debt',
];

const expectDaysInEverySection = (days: number) =>
  SECTION_TEST_IDS.forEach(testId =>
    expect(screen.getByTestId(testId)).toHaveTextContent(`${days}`),
  );

describe('pages/Stats/Liquidations', () => {
  it('renders every section with the 30d period by default', () => {
    renderComponent(<Liquidations />);

    expectDaysInEverySection(30);
  });

  it.each([
    ['24h', 1],
    ['7d', 7],
    ['30d', 30],
  ])('passes the days of the %s period to every section', (periodLabel, days) => {
    renderComponent(<Liquidations />);

    fireEvent.click(screen.getByText(periodLabel));

    expectDaysInEverySection(days);
  });
});
