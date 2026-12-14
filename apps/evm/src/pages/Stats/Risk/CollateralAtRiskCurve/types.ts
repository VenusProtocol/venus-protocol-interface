export interface CurveDatum {
  drawdownPercentage: number;
  eligibleCollateralUsdCents: string | null;
  eligibleCollateralDollars: number | null;
  nearMissCollateralUsdCents: string | null;
  nearMissCollateralDollars: number | null;
  collateralAtRiskUsdCents: string | null;
  collateralAtRiskDollars: number | null;
}
