import type { Mock } from 'vitest';

import { useGetRiskDashboardMarketSnapshots } from 'clients/api';
import { renderHook } from 'testUtils/render';
import { useMarketColors } from '..';

vi.mock('hooks/useImageAccentColors', () => ({
  useImageAccentColors: () => ({}),
}));

vi.mock('../../useGetMarketTokens', () => ({
  useGetMarketTokens: () => new Map(),
}));

const MARKET_A = '0x00000000000000000000000000000000000000aA';
const MARKET_B = '0x00000000000000000000000000000000000000bB';
const MARKET_C = '0x00000000000000000000000000000000000000cC';

describe('useMarketColors', () => {
  beforeEach(() => {
    (useGetRiskDashboardMarketSnapshots as Mock).mockReturnValue({ data: undefined });
  });

  it('gives a colour only to the markets of the chart, spread over the hue circle', () => {
    const { result } = renderHook(() => useMarketColors([MARKET_A, MARKET_B, 'others']));

    expect(result.current.colorByMarket).toEqual({
      [MARKET_A]: 'hsl(0.00 70% 55%)',
      [MARKET_B]: 'hsl(180.00 70% 55%)',
    });
  });

  it('gives the same markets the same colours in another chart, in any order', () => {
    const { result: first } = renderHook(() => useMarketColors([MARKET_A, MARKET_C]));
    const { result: second } = renderHook(() => useMarketColors([MARKET_C, MARKET_A]));

    expect(second.current.colorByMarket).toEqual(first.current.colorByMarket);
  });
});
