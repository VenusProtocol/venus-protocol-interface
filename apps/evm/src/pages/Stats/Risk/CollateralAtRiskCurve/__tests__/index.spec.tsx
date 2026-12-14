import { screen } from '@testing-library/react';

import { theme } from '@venusprotocol/ui';
import en from 'libs/translations/translations/en.json';
import { renderComponent } from 'testUtils/render';
import { CollateralAtRiskCurve } from '..';

// Show the chart parts that the test checks
vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  LineChart: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Line: ({ dataKey, stroke }: { dataKey: string; stroke: string }) => (
    <div data-testid="curve-line" data-key={dataKey} data-stroke={stroke} />
  ),
  ReferenceLine: ({ x }: { x: number }) => <div data-testid="curve-marker" data-x={x} />,
  CartesianGrid: () => null,
  Tooltip: () => null,
  XAxis: () => null,
  YAxis: () => null,
}));

const points = [
  {
    drawdownRatio: 0.3,
    eligibleWalletCount: 0,
    atRiskWalletCount: 0,
    collateralAtRiskUsdCents: '100',
    eligibleCollateralUsdCents: '200',
    eligibleDebtUsdCents: '0',
    estimatedBadDebtUsdCents: '0',
  },
];

describe('CollateralAtRiskCurve', () => {
  it('draws an eligible line and a near-miss line, with a legend for each', () => {
    renderComponent(<CollateralAtRiskCurve points={points} />);

    expect(
      screen
        .getAllByTestId('curve-line')
        .map(line => [line.getAttribute('data-key'), line.getAttribute('data-stroke')]),
    ).toEqual([
      ['eligibleCollateralDollars', theme.colors.red],
      ['nearMissCollateralDollars', theme.colors.blue],
    ]);
    expect(
      screen.getByText(en.statsPage.risk.affectedWallets.buckets.eligible),
    ).toBeInTheDocument();
    expect(
      screen.getByText(en.statsPage.risk.affectedWallets.buckets.nearMiss),
    ).toBeInTheDocument();
    expect(screen.queryByTestId('curve-marker')).not.toBeInTheDocument();
  });

  it('draws only the near-miss line when no point has eligible collateral', () => {
    renderComponent(
      <CollateralAtRiskCurve points={[{ ...points[0], eligibleCollateralUsdCents: null }]} />,
    );

    expect(screen.getAllByTestId('curve-line').map(line => line.getAttribute('data-key'))).toEqual([
      'nearMissCollateralDollars',
    ]);
    expect(
      screen.queryByText(en.statsPage.risk.affectedWallets.buckets.eligible),
    ).not.toBeInTheDocument();
  });

  it('draws one collateral at risk line with the calibrated definition', () => {
    renderComponent(
      <CollateralAtRiskCurve
        points={[{ ...points[0], calibratedCollateralAtRiskUsdCents: '50' }]}
        definition="calibrated"
      />,
    );

    expect(
      screen
        .getAllByTestId('curve-line')
        .map(line => [line.getAttribute('data-key'), line.getAttribute('data-stroke')]),
    ).toEqual([['collateralAtRiskDollars', theme.colors.red]]);
    expect(screen.getByText(en.statsPage.risk.collateralAtRisk)).toBeInTheDocument();
    expect(
      screen.queryByText(en.statsPage.risk.affectedWallets.buckets.nearMiss),
    ).not.toBeInTheDocument();
  });

  it('shows the marker at the selected drawdown', () => {
    renderComponent(<CollateralAtRiskCurve points={points} markerDrawdownPercentage={30} />);

    expect(screen.getByTestId('curve-marker')).toHaveAttribute('data-x', '30');
  });
});
