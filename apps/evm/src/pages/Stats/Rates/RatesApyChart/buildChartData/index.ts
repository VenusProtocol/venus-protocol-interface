import type { ApiRiskDashboardRatesHistorySlot } from 'clients/api';
import { getAddress } from 'viem';
import type { Metric } from '../../../types';
import { readPointApyPercentage } from '../readPointApyPercentage';
import type { ChartDatum } from '../types';

export const buildChartData = (
  series: ApiRiskDashboardRatesHistorySlot[],
  metric: Metric,
): ChartDatum[] =>
  series.map(slot => {
    const datum: ChartDatum = {
      timestamp: new Date(slot.blockTimestamp).getTime(),
      blockNumber: slot.blockNumber,
    };
    for (const point of slot.byMarket) {
      datum[getAddress(point.marketAddress)] = readPointApyPercentage(point, metric);
    }
    return datum;
  });
