import { AXIS_HEADROOM_FACTOR, getAxisStep } from '../../../roundUpToScale';
import type { ChartDatum } from '../types';

export const getYAxisDomain = (chartData: ChartDatum[]) => {
  let maxSupplyTotal = 0;
  let maxBorrowTotal = 0;

  for (const datum of chartData) {
    if (datum.supplyTotal > maxSupplyTotal) {
      maxSupplyTotal = datum.supplyTotal;
    }
    if (datum.borrowTotal > maxBorrowTotal) {
      maxBorrowTotal = datum.borrowTotal;
    }
  }

  const range = maxSupplyTotal + maxBorrowTotal;
  if (range <= 0) {
    return { domain: [0, 0], ticks: [0] };
  }

  // One step for both sides, so the ticks above and below 0 are even
  const step = getAxisStep(range);
  const bottom = -Math.ceil((maxBorrowTotal * AXIS_HEADROOM_FACTOR) / step) * step;
  const top = Math.ceil((maxSupplyTotal * AXIS_HEADROOM_FACTOR) / step) * step;
  const ticks = Array.from(
    { length: (top - bottom) / step + 1 },
    (_, index) => bottom + index * step,
  );

  return { domain: [bottom, top], ticks };
};
