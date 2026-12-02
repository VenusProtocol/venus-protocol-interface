import { roundUpToScale } from '../../../roundUpToScale';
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

  return [-roundUpToScale(maxBorrowTotal), roundUpToScale(maxSupplyTotal)];
};
