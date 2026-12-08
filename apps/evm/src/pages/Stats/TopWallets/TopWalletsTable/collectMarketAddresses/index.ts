import { parseSeriesKey } from '../parseSeriesKey';
import type { ChartDatum } from '../types';

export const collectMarketAddresses = (chartData: ChartDatum[]) => {
  const seen = new Set<string>();
  const ordered: string[] = [];
  for (const datum of chartData) {
    for (const key of Object.keys(datum)) {
      const parsed = parseSeriesKey(key);
      if (!parsed) {
        continue;
      }
      if (!seen.has(parsed.marketAddress)) {
        seen.add(parsed.marketAddress);
        ordered.push(parsed.marketAddress);
      }
    }
  }
  return ordered;
};
