import BigNumber from 'bignumber.js';

interface SumCollateralAtRiskUsdCentsInput {
  eligibleCollateralUsdCents?: string | null;
  nearMissCollateralUsdCents: string;
}

// When the eligible collateral is missing, return only the near-miss collateral
export const sumCollateralAtRiskUsdCents = ({
  eligibleCollateralUsdCents,
  nearMissCollateralUsdCents,
}: SumCollateralAtRiskUsdCentsInput) =>
  eligibleCollateralUsdCents === undefined || eligibleCollateralUsdCents === null
    ? nearMissCollateralUsdCents
    : new BigNumber(eligibleCollateralUsdCents).plus(nearMissCollateralUsdCents).toFixed();
