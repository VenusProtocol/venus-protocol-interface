import { getDrawdownFigures } from '..';

const pointWithoutEligibleCollateral = {
  drawdownRatio: 0.3,
  eligibleWalletCount: 10,
  atRiskWalletCount: 20,
  collateralAtRiskUsdCents: '300',
  eligibleDebtUsdCents: '400',
  estimatedBadDebtUsdCents: '500',
};

const point = {
  ...pointWithoutEligibleCollateral,
  eligibleCollateralUsdCents: '1000',
  calibratedAtRiskWalletCount: 2,
  calibratedCollateralAtRiskUsdCents: '30',
  eligibleAboveOneDollarWalletCount: 1,
  eligibleAboveOneDollarCollateralUsdCents: '700',
  eligibleAboveOneDollarDebtUsdCents: '40',
  badDebtAboveSupplyUsdCents: '50',
  deprecatedBadDebtAboveSupplyUsdCents: '5',
};

describe('getDrawdownFigures', () => {
  it('returns the current figures for the Venus definition', () => {
    expect(getDrawdownFigures(point, 'venus')).toEqual({
      eligibleWalletCount: 10,
      atRiskWalletCount: 20,
      eligibleCollateralUsdCents: '1000',
      nearMissCollateralUsdCents: '300',
      collateralAtRiskUsdCents: '1300',
      eligibleDebtUsdCents: '400',
      badDebtUsdCents: '500',
      deprecatedBadDebtUsdCents: null,
    });
  });

  it('returns the calibrated figures for the calibrated definition', () => {
    expect(getDrawdownFigures(point, 'calibrated')).toEqual({
      eligibleWalletCount: 1,
      atRiskWalletCount: 2,
      eligibleCollateralUsdCents: null,
      nearMissCollateralUsdCents: null,
      collateralAtRiskUsdCents: '30',
      eligibleDebtUsdCents: '40',
      badDebtUsdCents: '50',
      deprecatedBadDebtUsdCents: '5',
    });
  });

  it('uses the near-miss collateral only when the point has no eligible collateral', () => {
    expect(
      getDrawdownFigures(
        { ...pointWithoutEligibleCollateral, eligibleCollateralUsdCents: null },
        'venus',
      ),
    ).toMatchObject({
      eligibleCollateralUsdCents: null,
      nearMissCollateralUsdCents: '300',
      collateralAtRiskUsdCents: '300',
    });
  });

  it('returns null calibrated figures when the point has none', () => {
    expect(getDrawdownFigures(pointWithoutEligibleCollateral, 'calibrated')).toEqual({
      eligibleWalletCount: null,
      atRiskWalletCount: null,
      eligibleCollateralUsdCents: null,
      nearMissCollateralUsdCents: null,
      collateralAtRiskUsdCents: null,
      eligibleDebtUsdCents: null,
      badDebtUsdCents: null,
      deprecatedBadDebtUsdCents: null,
    });
  });
});
