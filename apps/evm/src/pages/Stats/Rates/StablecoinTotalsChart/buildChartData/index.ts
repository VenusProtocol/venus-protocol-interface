import type { ApiRiskDashboardStablecoinRatesSlot } from 'clients/api';
import { convertCentsToDollars } from '../../../convertCentsToDollars';
import type { ChartDatum } from '../types';

export const buildChartData = (series: ApiRiskDashboardStablecoinRatesSlot[]): ChartDatum[] =>
  series.map(slot => ({
    timestamp: new Date(slot.blockTimestamp).getTime(),
    blockNumber: slot.blockNumber,
    supplyDollars: convertCentsToDollars(slot.totalSupplyUsdCents),
    borrowsDollars: convertCentsToDollars(slot.totalBorrowsUsdCents),
    totalSupplyUsdCents: slot.totalSupplyUsdCents,
    totalBorrowsUsdCents: slot.totalBorrowsUsdCents,
  }));
