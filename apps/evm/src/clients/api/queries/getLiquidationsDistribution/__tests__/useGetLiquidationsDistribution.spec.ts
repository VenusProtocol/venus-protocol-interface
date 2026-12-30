import { act, waitFor } from '@testing-library/react';

import { ONE_DAY_MS, ONE_HOUR_MS } from 'constants/time';
import { renderHook } from 'testUtils/render';
import { ChainId } from 'types';
import * as getLiquidationsDistributionQueries from '..';
import { useGetLiquidationsDistribution } from '../useGetLiquidationsDistribution';

const NOW_MS = Date.UTC(2026, 11, 1);

describe('useGetLiquidationsDistribution', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(NOW_MS);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('asks for the period that ends at the time of each request', async () => {
    const getLiquidationsDistributionSpy = vi
      .spyOn(getLiquidationsDistributionQueries, 'getLiquidationsDistribution')
      .mockResolvedValue(
        {} as getLiquidationsDistributionQueries.GetLiquidationsDistributionOutput,
      );

    const { result } = renderHook(() =>
      useGetLiquidationsDistribution({ by: 'collateral', periodDays: 1 }),
    );
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    vi.setSystemTime(NOW_MS + ONE_HOUR_MS);
    await act(() => result.current.refetch());

    expect(getLiquidationsDistributionSpy).toHaveBeenLastCalledWith({
      chainId: ChainId.BSC_TESTNET,
      by: 'collateral',
      fromMs: NOW_MS + ONE_HOUR_MS - ONE_DAY_MS,
    });
  });
});
