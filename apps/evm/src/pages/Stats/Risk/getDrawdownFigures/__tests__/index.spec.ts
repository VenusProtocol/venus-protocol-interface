import { getDrawdownFigures } from '..';

const point = {
  drawdownRatio: 0.3,
  eligibleWalletCount: 10,
  atRiskWalletCount: 20,
  collateralAtRiskUsdCents: '300',
  eligibleDebtUsdCents: '400',
  estimatedBadDebtUsdCents: '500',
  calibratedAtRiskWalletCount: 2,
  calibratedCollateralAtRiskUsdCents: '30',
  eligibleAboveOneDollarWalletCount: 1,
  eligibleAboveOneDollarDebtUsdCents: '40',
  badDebtAboveSupplyUsdCents: '50',
  deprecatedBadDebtAboveSupplyUsdCents: '5',
};

describe('getDrawdownFigures', () => {
  it('returns the current figures for the Venus definition', () => {
    expect(getDrawdownFigures(point, 'venus')).toEqual({
      eligibleWalletCount: 10,
      atRiskWalletCount: 20,
      collateralAtRiskUsdCents: '300',
      eligibleDebtUsdCents: '400',
      badDebtUsdCents: '500',
      deprecatedBadDebtUsdCents: null,
    });
  });

  it('returns the calibrated figures for the calibrated definition', () => {
    expect(getDrawdownFigures(point, 'calibrated')).toEqual({
      eligibleWalletCount: 1,
      atRiskWalletCount: 2,
      collateralAtRiskUsdCents: '30',
      eligibleDebtUsdCents: '40',
      badDebtUsdCents: '50',
      deprecatedBadDebtUsdCents: '5',
    });
  });

  it('returns null calibrated figures when the point has none', () => {
    const pointWithoutCalibratedFigures = {
      drawdownRatio: 0.3,
      eligibleWalletCount: 10,
      atRiskWalletCount: 20,
      collateralAtRiskUsdCents: '300',
      eligibleDebtUsdCents: '400',
      estimatedBadDebtUsdCents: '500',
    };

    expect(getDrawdownFigures(pointWithoutCalibratedFigures, 'calibrated')).toEqual({
      eligibleWalletCount: null,
      atRiskWalletCount: null,
      collateralAtRiskUsdCents: null,
      eligibleDebtUsdCents: null,
      badDebtUsdCents: null,
      deprecatedBadDebtUsdCents: null,
    });
  });
});
