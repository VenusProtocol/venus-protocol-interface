import type { ApiLiquidationsDailyDay } from 'clients/api';
import type { ChartDatum } from '../types';

export const buildChartData = (series: ApiLiquidationsDailyDay[]): ChartDatum[] =>
  series.map(day => ({
    day: day.day,
    count: Number(day.count),
    debtRepaidUsdCents: day.debtRepaidUsdCents,
    collateralSeizedUsdCents: day.collateralSeizedUsdCents,
    activeLiquidators: day.activeLiquidators,
  }));
