import { MAX_DRAWDOWN_PERCENTAGE } from 'containers/DrawdownControls/constants';
import type { StressRow } from '../types';

export type CurveDatum = { drawdownPercentage: number } & Record<string, number>;

export const buildCurveData = (rows: StressRow[]): CurveDatum[] =>
  Array.from({ length: MAX_DRAWDOWN_PERCENTAGE + 1 }, (_, drawdownPercentage) => {
    const datum: CurveDatum = { drawdownPercentage };

    for (const row of rows) {
      const point = row.points?.[drawdownPercentage];

      if (point) {
        datum[row.id] = Number(point.stressedBadDebtUsdCents);
      }
    }

    return datum;
  });
