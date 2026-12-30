import type { ApiRiskDashboardMarketSnapshotSlot } from 'clients/api';
import { getAddress } from 'viem';
import type { Metric } from '../../types';
import { OTHERS_KEY } from '../constants';
import { readPointValue } from '../readPointValue';
import { readSlotTotal } from '../readSlotTotal';
import type { ChartDatum } from '../types';

export const buildChartData = (
  series: ApiRiskDashboardMarketSnapshotSlot[],
  metric: Metric,
  isMajorMarket: (market: string) => boolean,
) =>
  series.map(slot => {
    const datum: ChartDatum = {
      timestamp: new Date(slot.blockTimestamp).getTime(),
      blockNumber: slot.blockNumber,
      total: readSlotTotal(slot, metric),
    };

    let othersValue = 0;
    for (const point of slot.byMarket) {
      const market = getAddress(point.marketAddress);
      const value = readPointValue(point, metric);
      if (isMajorMarket(market)) {
        datum[market] = value;
      } else {
        othersValue += value;
      }
    }
    if (othersValue > 0) {
      datum[OTHERS_KEY] = othersValue;
    }
    return datum;
  });
