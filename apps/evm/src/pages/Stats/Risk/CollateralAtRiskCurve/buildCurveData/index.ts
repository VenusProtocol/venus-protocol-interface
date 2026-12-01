import type { ApiRiskDashboardDrawdownPoint } from 'clients/api';
import { convertCentsToDollars } from '../../../convertCentsToDollars';
import type { CurveDatum } from '../types';

export const buildCurveData = (points: ApiRiskDashboardDrawdownPoint[]): CurveDatum[] =>
  points.map(point => ({
    drawdownPercentage: Math.round(point.drawdownRatio * 100),
    collateralAtRiskUsdCents: point.collateralAtRiskUsdCents,
    collateralAtRiskDollars: convertCentsToDollars(point.collateralAtRiskUsdCents),
  }));
