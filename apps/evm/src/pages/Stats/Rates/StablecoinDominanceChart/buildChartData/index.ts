import type { ApiRiskDashboardStablecoinRatesSlot } from 'clients/api';
import { getAddress } from 'viem';
import type { Metric } from '../../../types';
import { readAssetShare } from '../readAssetShare';
import type { ChartDatum } from '../types';

export const buildChartData = (
  series: ApiRiskDashboardStablecoinRatesSlot[],
  metric: Metric,
): ChartDatum[] =>
  series.map(slot => {
    const datum: ChartDatum = {
      timestamp: new Date(slot.blockTimestamp).getTime(),
      blockNumber: slot.blockNumber,
    };
    for (const asset of slot.byAsset) {
      datum[getAddress(asset.marketAddress)] = readAssetShare(asset, metric);
    }
    return datum;
  });
