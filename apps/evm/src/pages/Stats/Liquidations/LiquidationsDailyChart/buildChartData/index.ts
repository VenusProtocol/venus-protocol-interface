import type { ApiLiquidationsDailyDay } from 'clients/api';
import { ONE_DAY_MS } from 'constants/time';
import type { ChartDatum } from '../types';

const getUtcDayStartMs = (timestampMs: number) => Math.floor(timestampMs / ONE_DAY_MS) * ONE_DAY_MS;

export interface BuildChartDataInput {
  series: ApiLiquidationsDailyDay[];
  fromMs?: number;
  nowMs: number;
}

// The API leaves out days with no liquidations, so add them with 0
export const buildChartData = ({ series, fromMs, nowMs }: BuildChartDataInput): ChartDatum[] => {
  if (series.length === 0) {
    return [];
  }

  const dayByStartMs = new Map(series.map(day => [Date.parse(day.day), day]));
  const startMs = fromMs ?? Math.min(...dayByStartMs.keys());
  const endMs = Math.max(nowMs, ...dayByStartMs.keys());

  const chartData: ChartDatum[] = [];
  for (let dayStartMs = getUtcDayStartMs(startMs); dayStartMs <= endMs; dayStartMs += ONE_DAY_MS) {
    const day = dayByStartMs.get(dayStartMs);
    chartData.push({
      // The API client gives days as YYYY-MM-DD
      day: new Date(dayStartMs).toISOString().slice(0, 10),
      count: Number(day?.count ?? 0),
      debtRepaidUsdCents: day?.debtRepaidUsdCents ?? '0',
      collateralSeizedUsdCents: day?.collateralSeizedUsdCents ?? '0',
      activeLiquidators: day?.activeLiquidators ?? '0',
    });
  }
  return chartData;
};
