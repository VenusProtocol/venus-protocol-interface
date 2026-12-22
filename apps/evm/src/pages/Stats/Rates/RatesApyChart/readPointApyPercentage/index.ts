import { convertDecimalToPercentage } from 'utilities';
import type { Metric } from '../../../types';

export const readPointApyPercentage = (
  point: { supplyApy: number; borrowApy: number },
  metric: Metric,
) => convertDecimalToPercentage(metric === 'supply' ? point.supplyApy : point.borrowApy);
