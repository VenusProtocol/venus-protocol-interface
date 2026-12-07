import { buildCurveData } from '..';

const makePoint = (drawdownRatio: number, collateralAtRiskUsdCents: string) => ({
  drawdownRatio,
  eligibleWalletCount: 0,
  atRiskWalletCount: 0,
  collateralAtRiskUsdCents,
  eligibleDebtUsdCents: '0',
  estimatedBadDebtUsdCents: '0',
});

describe('buildCurveData', () => {
  it('converts each point to a drawdown percent and a dollar value', () => {
    // 0.29 * 100 = 28.999999999999996
    expect(buildCurveData([makePoint(0, '0'), makePoint(0.29, '150')], 'venus')).toEqual([
      { drawdownPercentage: 0, collateralAtRiskUsdCents: '0', collateralAtRiskDollars: 0 },
      { drawdownPercentage: 29, collateralAtRiskUsdCents: '150', collateralAtRiskDollars: 1.5 },
    ]);
  });

  it('uses the calibrated collateral at risk, with gaps where it is missing', () => {
    expect(
      buildCurveData(
        [
          { ...makePoint(0.1, '150'), calibratedCollateralAtRiskUsdCents: '90' },
          makePoint(0.2, '150'),
        ],
        'calibrated',
      ),
    ).toEqual([
      { drawdownPercentage: 10, collateralAtRiskUsdCents: '90', collateralAtRiskDollars: 0.9 },
      { drawdownPercentage: 20, collateralAtRiskUsdCents: null, collateralAtRiskDollars: null },
    ]);
  });
});
