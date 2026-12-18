import type { ApiRiskDashboardStablecoinRatesSlot } from 'clients/api';
import { getAddress } from 'viem';
import type { Metric } from '../../../types';
import { readAssetShare } from '../readAssetShare';

export const collectMarketsByLatestShare = (
  series: ApiRiskDashboardStablecoinRatesSlot[],
  metric: Metric,
) => {
  const latestShareByMarket = new Map<string, number>();
  for (const slot of series) {
    for (const asset of slot.byAsset) {
      latestShareByMarket.set(getAddress(asset.marketAddress), readAssetShare(asset, metric));
    }
  }
  return [...latestShareByMarket.entries()]
    .sort((entryA, entryB) => entryB[1] - entryA[1])
    .map(([market]) => market);
};
