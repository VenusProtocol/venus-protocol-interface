import type { ApiRiskDashboardDrawdownPoint } from 'clients/api';
import { convertCentsToDollars } from '../../../convertCentsToDollars';
import { type RiskDefinition, getDrawdownFigures } from '../../getDrawdownFigures';
import type { CurveDatum } from '../types';

export const buildCurveData = (
  points: ApiRiskDashboardDrawdownPoint[],
  definition: RiskDefinition,
): CurveDatum[] =>
  points.map(point => {
    const { collateralAtRiskUsdCents } = getDrawdownFigures(point, definition);

    return {
      drawdownPercentage: Math.round(point.drawdownRatio * 100),
      collateralAtRiskUsdCents,
      collateralAtRiskDollars:
        collateralAtRiskUsdCents === null ? null : convertCentsToDollars(collateralAtRiskUsdCents),
    };
  });
