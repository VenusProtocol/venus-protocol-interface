import type { ApiRiskDashboardMarketSnapshotSlot } from 'clients/api';
import { getAddress } from 'viem';
import type { Metric } from '../../types';
import { readPointValue } from '../readPointValue';

export interface SelectTopMarketsInput {
  slot?: ApiRiskDashboardMarketSnapshotSlot;
  metric: Metric;
  count: number;
}

export const selectTopMarkets = ({ slot, metric, count }: SelectTopMarketsInput) =>
  (slot?.byMarket ?? [])
    .map(point => ({
      marketAddress: getAddress(point.marketAddress),
      valueDollars: readPointValue(point, metric),
    }))
    .filter(market => market.valueDollars > 0)
    .sort((marketA, marketB) => marketB.valueDollars - marketA.valueDollars)
    .slice(0, count);
