import type { ApiRiskDashboardMarketSnapshotSlot } from 'clients/api';
import { getAddress } from 'viem';
import type { Metric } from '../../types';
import { readPointValue } from '../readPointValue';

export const computePeakByMarket = (
  series: ApiRiskDashboardMarketSnapshotSlot[],
  metric: Metric,
) => {
  const peaks = new Map<string, number>();
  for (const slot of series) {
    for (const point of slot.byMarket) {
      const market = getAddress(point.marketAddress);
      const value = readPointValue(point, metric);
      const currentPeak = peaks.get(market) ?? 0;
      if (value > currentPeak) {
        peaks.set(market, value);
      }
    }
  }
  return peaks;
};
