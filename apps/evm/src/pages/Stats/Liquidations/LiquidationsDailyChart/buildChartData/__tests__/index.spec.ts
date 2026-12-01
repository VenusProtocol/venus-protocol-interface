import type { ApiLiquidationsDailyDay } from 'clients/api';
import { buildChartData } from '..';

const makeDay = (day: string, count: string): ApiLiquidationsDailyDay => ({
  day,
  count,
  debtRepaidUsdCents: '100',
  collateralSeizedUsdCents: '110',
  activeLiquidators: '1',
});

const emptyDay = (day: string) => ({
  day,
  count: 0,
  debtRepaidUsdCents: '0',
  collateralSeizedUsdCents: '0',
  activeLiquidators: '0',
});

describe('buildChartData', () => {
  it('adds the days with no liquidations from the period start to today', () => {
    const chartData = buildChartData({
      series: [makeDay('2026-11-25', '47'), makeDay('2026-11-27', '1')],
      fromMs: Date.UTC(2026, 10, 24, 12, 30),
      nowMs: Date.UTC(2026, 10, 28, 9),
    });

    expect(chartData).toEqual([
      emptyDay('2026-11-24'),
      { ...makeDay('2026-11-25', '47'), count: 47 },
      emptyDay('2026-11-26'),
      { ...makeDay('2026-11-27', '1'), count: 1 },
      emptyDay('2026-11-28'),
    ]);
  });

  it('starts at the first day with liquidations when the period has no start', () => {
    const chartData = buildChartData({
      series: [makeDay('2026-11-25', '2')],
      nowMs: Date.UTC(2026, 10, 26, 9),
    });

    expect(chartData.map(datum => datum.day)).toEqual(['2026-11-25', '2026-11-26']);
  });

  it('returns no data when the period has no liquidations', () => {
    expect(
      buildChartData({ series: [], fromMs: Date.UTC(2026, 10, 24), nowMs: Date.UTC(2026, 10, 28) }),
    ).toEqual([]);
  });
});
