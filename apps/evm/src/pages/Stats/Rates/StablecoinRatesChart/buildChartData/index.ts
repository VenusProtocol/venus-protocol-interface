import type { ApiRiskDashboardStablecoinRatesSlot } from 'clients/api';
import { convertDecimalToPercentage } from 'utilities';
import type { ChartDatum } from '../types';

export const buildChartData = (series: ApiRiskDashboardStablecoinRatesSlot[]): ChartDatum[] =>
  series.map(slot => ({
    timestamp: new Date(slot.blockTimestamp).getTime(),
    blockNumber: slot.blockNumber,
    supplyApyPercentage: convertDecimalToPercentage(slot.supplyApy),
    borrowApyPercentage: convertDecimalToPercentage(slot.borrowApy),
  }));
