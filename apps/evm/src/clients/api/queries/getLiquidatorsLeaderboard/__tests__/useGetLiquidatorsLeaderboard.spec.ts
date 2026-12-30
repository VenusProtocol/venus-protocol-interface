import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook as renderHookTl, waitFor } from '@testing-library/react';
import { createElement } from 'react';
import type { Mock } from 'vitest';

import { ONE_DAY_MS, ONE_HOUR_MS } from 'constants/time';
import { useChainId } from 'libs/wallet';
import { renderHook } from 'testUtils/render';
import { ChainId } from 'types';
import * as getLiquidatorsLeaderboardQueries from '..';
import { useGetLiquidatorsLeaderboard } from '../useGetLiquidatorsLeaderboard';

const NOW_MS = Date.UTC(2026, 11, 1);

const MONTH_ROWS: getLiquidatorsLeaderboardQueries.LiquidatorLeaderboardRow[] = [
  {
    liquidatorAddress: '0x0870793286aaDa55D39CE7f82fb2766e8004cF43',
    liquidationCount: '10',
    debtRepaidUsdCents: '1000',
    collateralSeizedUsdCents: '1100',
    bonusUsdCents: '100',
  },
];

const renderLoadedMonth = async () => {
  vi.spyOn(getLiquidatorsLeaderboardQueries, 'getLiquidatorsLeaderboard')
    .mockResolvedValueOnce(MONTH_ROWS)
    .mockReturnValue(new Promise(() => {}));

  (useChainId as Mock).mockReturnValue({ chainId: ChainId.BSC_TESTNET });

  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const { result, rerender } = renderHookTl(
    ({ periodDays }) => useGetLiquidatorsLeaderboard({ limit: 10, periodDays }),
    {
      initialProps: { periodDays: 30 },
      wrapper: ({ children }) =>
        createElement(QueryClientProvider, { client: queryClient }, children),
    },
  );
  await waitFor(() => expect(result.current.data).toBe(MONTH_ROWS));

  return { result, rerender };
};

describe('useGetLiquidatorsLeaderboard', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(NOW_MS);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('asks for the period that ends at the time of each request', async () => {
    const getLiquidatorsLeaderboardSpy = vi
      .spyOn(getLiquidatorsLeaderboardQueries, 'getLiquidatorsLeaderboard')
      .mockResolvedValue([]);

    const { result } = renderHook(() => useGetLiquidatorsLeaderboard({ limit: 10, periodDays: 1 }));
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    vi.setSystemTime(NOW_MS + ONE_HOUR_MS);
    await act(() => result.current.refetch());

    expect(getLiquidatorsLeaderboardSpy).toHaveBeenLastCalledWith({
      chainId: ChainId.BSC_TESTNET,
      limit: 10,
      fromMs: NOW_MS + ONE_HOUR_MS - ONE_DAY_MS,
    });
  });

  it('keeps the liquidators of the previous period while the next period loads', async () => {
    const { result, rerender } = await renderLoadedMonth();

    rerender({ periodDays: 1 });

    expect(result.current.isPlaceholderData).toBe(true);
    expect(result.current.data).toBe(MONTH_ROWS);
  });

  it('drops the liquidators of the previous chain while the new chain loads', async () => {
    const { result, rerender } = await renderLoadedMonth();

    (useChainId as Mock).mockReturnValue({ chainId: ChainId.BSC_MAINNET });
    rerender({ periodDays: 30 });

    expect(result.current.data).toBeUndefined();
  });
});
