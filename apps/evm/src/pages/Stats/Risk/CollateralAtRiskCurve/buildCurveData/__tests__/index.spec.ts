import { buildCurveData } from '..';

const makePoint = (
  drawdownRatio: number,
  collateralAtRiskUsdCents: string,
  eligibleCollateralUsdCents?: string | null,
) => ({
  drawdownRatio,
  eligibleWalletCount: 0,
  atRiskWalletCount: 0,
  collateralAtRiskUsdCents,
  eligibleCollateralUsdCents,
  eligibleDebtUsdCents: '0',
  estimatedBadDebtUsdCents: '0',
});

describe('buildCurveData', () => {
  it('converts each point to a drawdown percent and the values of both lines', () => {
    // 0.29 * 100 = 28.999999999999996
    expect(
      buildCurveData([makePoint(0, '0', '0'), makePoint(0.29, '150', '400')], 'venus'),
    ).toEqual([
      {
        drawdownPercentage: 0,
        eligibleCollateralUsdCents: '0',
        eligibleCollateralDollars: 0,
        nearMissCollateralUsdCents: '0',
        nearMissCollateralDollars: 0,
        collateralAtRiskUsdCents: '0',
        collateralAtRiskDollars: 0,
      },
      {
        drawdownPercentage: 29,
        eligibleCollateralUsdCents: '400',
        eligibleCollateralDollars: 4,
        nearMissCollateralUsdCents: '150',
        nearMissCollateralDollars: 1.5,
        collateralAtRiskUsdCents: '550',
        collateralAtRiskDollars: 5.5,
      },
    ]);
  });

  it('uses the calibrated collateral at risk only, with gaps where it is missing', () => {
    expect(
      buildCurveData(
        [
          { ...makePoint(0.1, '150', '400'), calibratedCollateralAtRiskUsdCents: '90' },
          makePoint(0.2, '150', '400'),
        ],
        'calibrated',
      ),
    ).toEqual([
      {
        drawdownPercentage: 10,
        eligibleCollateralUsdCents: null,
        eligibleCollateralDollars: null,
        nearMissCollateralUsdCents: null,
        nearMissCollateralDollars: null,
        collateralAtRiskUsdCents: '90',
        collateralAtRiskDollars: 0.9,
      },
      {
        drawdownPercentage: 20,
        eligibleCollateralUsdCents: null,
        eligibleCollateralDollars: null,
        nearMissCollateralUsdCents: null,
        nearMissCollateralDollars: null,
        collateralAtRiskUsdCents: null,
        collateralAtRiskDollars: null,
      },
    ]);
  });
});
