import { act, waitFor } from '@testing-library/react';

import { ONE_DAY_MS, ONE_HOUR_MS } from 'constants/time';
import { renderHook } from 'testUtils/render';
import { ChainId } from 'types';
import * as getLiquidationsDailyQueries from '..';
import { useGetLiquidationsDaily } from '../useGetLiquidationsDaily';

const NOW_MS = Date.UTC(2026, 11, 1);

describe('useGetLiquidationsDaily', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(NOW_MS);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('asks for the period that ends at the time of each request', async () => {
    const getLiquidationsDailySpy = vi
      .spyOn(getLiquidationsDailyQueries, 'getLiquidationsDaily')
      .mockResolvedValue({} as getLiquidationsDailyQueries.GetLiquidationsDailyResponse);

    const { result } = renderHook(() => useGetLiquidationsDaily({ periodDays: 1 }));
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    vi.setSystemTime(NOW_MS + ONE_HOUR_MS);
    await act(() => result.current.refetch());

    expect(getLiquidationsDailySpy).toHaveBeenLastCalledWith({
      chainId: ChainId.BSC_TESTNET,
      fromMs: NOW_MS + ONE_HOUR_MS - ONE_DAY_MS,
    });
  });

  it('asks for the given bar interval', async () => {
    const getLiquidationsDailySpy = vi
      .spyOn(getLiquidationsDailyQueries, 'getLiquidationsDaily')
      .mockResolvedValue({} as getLiquidationsDailyQueries.GetLiquidationsDailyResponse);

    const { result } = renderHook(() => useGetLiquidationsDaily({ periodDays: 1, interval: '4h' }));
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(getLiquidationsDailySpy).toHaveBeenLastCalledWith({
      chainId: ChainId.BSC_TESTNET,
      fromMs: NOW_MS - ONE_DAY_MS,
      interval: '4h',
    });
  });
});
