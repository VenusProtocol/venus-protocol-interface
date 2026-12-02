import type { ApiRiskDashboardRatesHistorySlot } from 'clients/api';
import { getAddress } from 'viem';
import type { Metric } from '../../../types';
import { readPointApyPercentage } from '../readPointApyPercentage';

export const collectMarketsByLatestApy = (
  series: ApiRiskDashboardRatesHistorySlot[],
  metric: Metric,
) => {
  const latestApyByMarket = new Map<string, number>();
  for (const slot of series) {
    for (const point of slot.byMarket) {
      latestApyByMarket.set(getAddress(point.marketAddress), readPointApyPercentage(point, metric));
    }
  }
  return [...latestApyByMarket.entries()]
    .sort((entryA, entryB) => entryB[1] - entryA[1])
    .map(([market]) => market);
};
