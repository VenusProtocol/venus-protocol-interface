import type { ApiRiskDashboardDrawdownPoint } from 'clients/api';
import { convertCentsToDollars } from '../../../convertCentsToDollars';
import { type RiskDefinition, getDrawdownFigures } from '../../getDrawdownFigures';
import type { CurveDatum } from '../types';

const convertNullableCentsToDollars = (cents: string | null) =>
  cents === null ? null : convertCentsToDollars(cents);

export const buildCurveData = (
  points: ApiRiskDashboardDrawdownPoint[],
  definition: RiskDefinition,
): CurveDatum[] =>
  points.map(point => {
    const { eligibleCollateralUsdCents, nearMissCollateralUsdCents, collateralAtRiskUsdCents } =
      getDrawdownFigures(point, definition);

    return {
      drawdownPercentage: Math.round(point.drawdownRatio * 100),
      eligibleCollateralUsdCents,
      eligibleCollateralDollars: convertNullableCentsToDollars(eligibleCollateralUsdCents),
      nearMissCollateralUsdCents,
      nearMissCollateralDollars: convertNullableCentsToDollars(nearMissCollateralUsdCents),
      collateralAtRiskUsdCents,
      collateralAtRiskDollars: convertNullableCentsToDollars(collateralAtRiskUsdCents),
    };
  });
