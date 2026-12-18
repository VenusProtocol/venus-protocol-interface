import BigNumber from 'bignumber.js';
import type { StressRow } from '../types';

export interface SumStressAtDrawdownInput {
  rows: StressRow[];
  drawdownPercentage: number;
}

export const sumStressAtDrawdown = ({ rows, drawdownPercentage }: SumStressAtDrawdownInput) =>
  rows.reduce(
    (totals, row) => {
      const point = row.points?.[drawdownPercentage];

      if (!point) {
        return totals;
      }

      return {
        stressedEligibleDebtUsdCents: totals.stressedEligibleDebtUsdCents.plus(
          point.stressedEligibleDebtUsdCents,
        ),
        stressedBadDebtUsdCents: totals.stressedBadDebtUsdCents.plus(point.stressedBadDebtUsdCents),
      };
    },
    {
      stressedEligibleDebtUsdCents: new BigNumber(0),
      stressedBadDebtUsdCents: new BigNumber(0),
    },
  );
