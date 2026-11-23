import { convertCentsToDollars } from '../../convertCentsToDollars';
import type { Metric } from '../../types';

export const readPointValue = (
  point: { supplyUsdCents: string; borrowsUsdCents: string },
  metric: Metric,
) =>
  metric === 'supply'
    ? convertCentsToDollars(point.supplyUsdCents)
    : convertCentsToDollars(point.borrowsUsdCents);
