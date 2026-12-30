import { screen } from '@testing-library/react';

import { busd, xvs } from '__mocks__/models/tokens';
import { renderComponent } from 'testUtils/render';
import { formatSmartDcaDate, getSmartDcaBuyDates } from 'utilities';

import { PlanChart } from '..';

const firstBuyDate = new Date('2026-12-15T00:00:00Z');

const renderChart = (months: number) =>
  renderComponent(
    <PlanChart
      months={months}
      firstBuyDate={firstBuyDate}
      buyDates={getSmartDcaBuyDates({ firstBuyDate, count: months })}
      steps={[]}
      stableToken={busd}
      assetToken={xvs}
    />,
  );

describe('PlanChart', () => {
  it('shows each date once for a two-month plan', () => {
    renderChart(2);

    expect(screen.getAllByText(formatSmartDcaDate(firstBuyDate, 'shortDate'))).toHaveLength(1);
  });

  it('shows the middle date for longer plans', () => {
    renderChart(3);
    const [, midDate] = getSmartDcaBuyDates({ firstBuyDate, count: 3 });

    expect(screen.getByText(formatSmartDcaDate(midDate, 'shortDate'))).toBeInTheDocument();
  });
});
