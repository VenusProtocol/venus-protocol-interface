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
    expect(buildCurveData([makePoint(0, '0'), makePoint(0.29, '150')])).toEqual([
      { drawdownPercentage: 0, collateralAtRiskUsdCents: '0', collateralAtRiskDollars: 0 },
      { drawdownPercentage: 29, collateralAtRiskUsdCents: '150', collateralAtRiskDollars: 1.5 },
    ]);
  });
});
