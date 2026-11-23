import type { ApiRiskDashboardMarketSnapshotSlot } from 'clients/api';
import { convertCentsToDollars } from '../../convertCentsToDollars';
import type { Metric } from '../../types';

export const readSlotTotal = (slot: ApiRiskDashboardMarketSnapshotSlot, metric: Metric) =>
  metric === 'supply'
    ? convertCentsToDollars(slot.totalSupplyUsdCents)
    : convertCentsToDollars(slot.totalBorrowsUsdCents);
