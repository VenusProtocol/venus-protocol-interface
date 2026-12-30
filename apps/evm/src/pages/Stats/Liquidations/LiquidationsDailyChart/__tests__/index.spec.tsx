import type { Mock } from 'vitest';

import { useGetLiquidationsDaily } from 'clients/api';
import { ONE_DAY_MS } from 'constants/time';
import { renderComponent } from 'testUtils/render';
import { LiquidationsDailyChart } from '..';
import { buildChartData } from '../buildChartData';

vi.mock('clients/api', async importOriginal => ({
  ...(await importOriginal()),
  useGetLiquidationsDaily: vi.fn(),
}));

vi.mock('../buildChartData', () => ({
  buildChartData: vi.fn(() => []),
}));

const FETCHED_AT_MS = Date.UTC(2026, 11, 1, 12);

const SERIES = [
  {
    day: '2026-11-30',
    count: '2',
    debtRepaidUsdCents: '100',
    collateralSeizedUsdCents: '110',
    activeLiquidators: '1',
  },
];

describe('LiquidationsDailyChart', () => {
  beforeEach(() => {
    (useGetLiquidationsDaily as Mock).mockReturnValue({
      data: { chainId: '56', series: SERIES },
      dataUpdatedAt: FETCHED_AT_MS,
      isLoading: false,
      isError: false,
    });
  });

  it('fills the days of the period that ends at the fetch time', () => {
    renderComponent(<LiquidationsDailyChart periodDays={7} />);

    expect(useGetLiquidationsDaily).toHaveBeenCalledWith({ periodDays: 7 });
    expect(buildChartData).toHaveBeenCalledWith({
      series: SERIES,
      fromMs: FETCHED_AT_MS - 7 * ONE_DAY_MS,
      nowMs: FETCHED_AT_MS,
    });
  });

  it('fills four hour bars for the 24h period', () => {
    renderComponent(<LiquidationsDailyChart periodDays={1} interval="4h" />);

    expect(useGetLiquidationsDaily).toHaveBeenCalledWith({ periodDays: 1, interval: '4h' });
    expect(buildChartData).toHaveBeenCalledWith({
      series: SERIES,
      fromMs: FETCHED_AT_MS - ONE_DAY_MS,
      nowMs: FETCHED_AT_MS,
      interval: '4h',
    });
  });

  it('fills from the first day of the data for the whole history', () => {
    renderComponent(<LiquidationsDailyChart />);

    expect(buildChartData).toHaveBeenCalledWith({
      series: SERIES,
      fromMs: undefined,
      nowMs: FETCHED_AT_MS,
    });
  });

  it('moves the period to the time of each new fetch', () => {
    const { rerender } = renderComponent(<LiquidationsDailyChart periodDays={7} />);

    const refetchedAtMs = FETCHED_AT_MS + ONE_DAY_MS;
    (useGetLiquidationsDaily as Mock).mockReturnValue({
      data: { chainId: '56', series: [...SERIES] },
      dataUpdatedAt: refetchedAtMs,
      isLoading: false,
      isError: false,
    });
    rerender(<LiquidationsDailyChart periodDays={7} />);

    expect(buildChartData).toHaveBeenLastCalledWith({
      series: SERIES,
      fromMs: refetchedAtMs - 7 * ONE_DAY_MS,
      nowMs: refetchedAtMs,
    });
  });
});
