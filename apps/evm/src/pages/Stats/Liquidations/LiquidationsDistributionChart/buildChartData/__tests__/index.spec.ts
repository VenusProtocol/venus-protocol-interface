import type { LiquidationsDistributionRow } from 'clients/api';
import type { Address } from 'viem';
import { buildChartData } from '..';
import { OTHERS_KEY } from '../../../../HistoricalMarketChart/constants';

const makeMarketAddress = (index: number) => `0x${index.toString(16).padStart(40, '0')}` as Address;

const makeRow = (index: number, valueUsdCents: number, count = 1): LiquidationsDistributionRow => ({
  marketAddress: makeMarketAddress(index),
  valueUsdCents: String(valueUsdCents),
  count: String(count),
});

describe('buildChartData', () => {
  it('merges the markets of the same asset and sorts the assets by value', () => {
    const rows = [makeRow(1, 100, 1), makeRow(2, 500, 2), makeRow(3, 300, 4)];
    const symbolByMarketAddress: Record<string, string> = {
      [makeMarketAddress(1)]: 'USDT',
      [makeMarketAddress(2)]: 'BTCB',
      [makeMarketAddress(3)]: 'USDT',
    };
    const getMarketLabel = (marketAddress: string) => symbolByMarketAddress[marketAddress];

    expect(buildChartData({ rows, getMarketLabel, othersLabel: 'Others' })).toEqual([
      {
        marketAddress: makeMarketAddress(2),
        symbol: 'BTCB',
        valueDollars: 5,
        count: '2',
        valueUsdCents: '500',
      },
      {
        marketAddress: makeMarketAddress(3),
        symbol: 'USDT',
        valueDollars: 4,
        count: '5',
        valueUsdCents: '400',
      },
    ]);
  });

  it('keeps the top 10 assets and adds the others in one bar', () => {
    const rows = Array.from({ length: 12 }, (_, index) => makeRow(index + 1, (index + 1) * 100));

    const chartData = buildChartData({
      rows,
      getMarketLabel: marketAddress => marketAddress,
      othersLabel: 'Others',
    });

    expect(chartData).toHaveLength(11);
    expect(chartData[0].valueUsdCents).toBe('1200');
    expect(chartData[10]).toEqual({
      marketAddress: OTHERS_KEY,
      symbol: 'Others',
      valueDollars: 3,
      count: '2',
      valueUsdCents: '300',
    });
  });

  it('merges the assets before it keeps the top 10, so no others bar is added', () => {
    const rows = Array.from({ length: 11 }, (_, index) => makeRow(index + 1, (index + 1) * 100));
    const getMarketLabel = (marketAddress: string) =>
      marketAddress === makeMarketAddress(1) ? makeMarketAddress(2) : marketAddress;

    const chartData = buildChartData({ rows, getMarketLabel, othersLabel: 'Others' });

    expect(chartData).toHaveLength(10);
    expect(chartData.some(datum => datum.marketAddress === OTHERS_KEY)).toBe(false);
  });
});
