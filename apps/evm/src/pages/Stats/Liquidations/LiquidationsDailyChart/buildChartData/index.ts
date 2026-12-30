import type { ApiLiquidationsDailyDay, LiquidationsInterval } from 'clients/api';
import { ONE_DAY_MS } from 'constants/time';
import { FOUR_HOURS_MS } from '../constants';
import type { ChartDatum } from '../types';

export interface BuildChartDataInput {
  series: ApiLiquidationsDailyDay[];
  fromMs?: number;
  nowMs: number;
  interval?: LiquidationsInterval;
}

// The API leaves out periods with no liquidations, so add them with 0
export const buildChartData = ({
  series,
  fromMs,
  nowMs,
  interval,
}: BuildChartDataInput): ChartDatum[] => {
  if (series.length === 0) {
    return [];
  }

  const periodMs = interval === '4h' ? FOUR_HOURS_MS : ONE_DAY_MS;
  const dayByStartMs = new Map(series.map(day => [Date.parse(day.day), day]));
  const startMs = fromMs ?? Math.min(...dayByStartMs.keys());
  const firstPeriodStartMs = Math.floor(startMs / periodMs) * periodMs;
  const endMs = Math.max(nowMs, ...dayByStartMs.keys());

  const chartData: ChartDatum[] = [];
  for (let periodStartMs = firstPeriodStartMs; periodStartMs <= endMs; periodStartMs += periodMs) {
    const day = dayByStartMs.get(periodStartMs);
    const startsAt = new Date(periodStartMs).toISOString();
    chartData.push({
      // The API client gives days as YYYY-MM-DD
      day: interval ? startsAt : startsAt.slice(0, 10),
      count: Number(day?.count ?? 0),
      debtRepaidUsdCents: day?.debtRepaidUsdCents ?? '0',
      collateralSeizedUsdCents: day?.collateralSeizedUsdCents ?? '0',
      activeLiquidators: day?.activeLiquidators ?? '0',
    });
  }
  return chartData;
};
