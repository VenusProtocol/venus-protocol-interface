import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { createElement } from 'react';
import type { Mock } from 'vitest';

import { ONE_DAY_MS, ONE_HOUR_MS } from 'constants/time';
import { useChainId } from 'libs/wallet';
import { ChainId } from 'types';
import * as getLiquidationEventsQueries from '..';
import { useGetLiquidationEvents } from '../useGetLiquidationEvents';

const NOW_MS = Date.UTC(2026, 11, 1);

const FIRST_PAGE_OUTPUT: getLiquidationEventsQueries.GetLiquidationEventsOutput = {
  count: 11,
  events: [],
};

const renderEventsHook = () => {
  vi.spyOn(getLiquidationEventsQueries, 'getLiquidationEvents').mockImplementation(({ page }) =>
    page === 1 ? Promise.resolve(FIRST_PAGE_OUTPUT) : new Promise(() => {}),
  );
  (useChainId as Mock).mockReturnValue({ chainId: ChainId.BSC_TESTNET });

  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

  return renderHook(({ page }) => useGetLiquidationEvents({ page, limit: 10, periodDays: 1 }), {
    initialProps: { page: 1 },
    wrapper: ({ children }) =>
      createElement(QueryClientProvider, { client: queryClient }, children),
  });
};

describe('useGetLiquidationEvents', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(NOW_MS);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('keeps the events of the previous page while the next page loads', async () => {
    const { result, rerender } = renderEventsHook();
    await waitFor(() => expect(result.current.data).toBe(FIRST_PAGE_OUTPUT));

    rerender({ page: 2 });

    expect(result.current.data).toBe(FIRST_PAGE_OUTPUT);
  });

  it('drops the events of the previous chain while the new chain loads', async () => {
    const { result, rerender } = renderEventsHook();
    await waitFor(() => expect(result.current.data).toBe(FIRST_PAGE_OUTPUT));

    (useChainId as Mock).mockReturnValue({ chainId: ChainId.BSC_MAINNET });
    rerender({ page: 2 });

    expect(result.current.data).toBeUndefined();
  });

  it('asks for the period that ends at the time of each request', async () => {
    const { result } = renderEventsHook();
    await waitFor(() => expect(result.current.data).toBe(FIRST_PAGE_OUTPUT));

    vi.setSystemTime(NOW_MS + ONE_HOUR_MS);
    await act(() => result.current.refetch());

    expect(getLiquidationEventsQueries.getLiquidationEvents).toHaveBeenLastCalledWith({
      chainId: ChainId.BSC_TESTNET,
      page: 1,
      limit: 10,
      fromMs: NOW_MS + ONE_HOUR_MS - ONE_DAY_MS,
    });
  });
});
