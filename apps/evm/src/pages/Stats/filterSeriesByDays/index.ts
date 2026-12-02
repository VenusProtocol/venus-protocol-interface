import { ONE_DAY_MS } from 'constants/time';

export interface FilterSeriesByDaysInput<TPoint extends { blockTimestamp: string | number }> {
  series: TPoint[];
  days: number;
}

export const filterSeriesByDays = <TPoint extends { blockTimestamp: string | number }>({
  series,
  days,
}: FilterSeriesByDaysInput<TPoint>) => {
  const latestPoint = series[series.length - 1];

  if (!latestPoint) {
    return series;
  }

  const startTimestampMs = new Date(latestPoint.blockTimestamp).getTime() - days * ONE_DAY_MS;

  return series.filter(point => new Date(point.blockTimestamp).getTime() >= startTimestampMs);
};
