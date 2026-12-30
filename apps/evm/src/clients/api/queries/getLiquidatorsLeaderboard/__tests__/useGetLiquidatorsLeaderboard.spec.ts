import { QueryClient } from '@tanstack/react-query';
import { waitFor } from '@testing-library/react';
import type { Mock } from 'vitest';

import { renderHook } from 'testUtils/render';
import { restService } from 'utilities';
import { useGetLiquidatorsLeaderboard } from '../useGetLiquidatorsLeaderboard';

vi.mock('utilities/restService');

const row = {
  liquidatorAddress: '0870793286aada55d39ce7f82fb2766e8004cf43',
  liquidationCount: '47125',
  debtRepaidUsdCents: '58153483088',
  collateralSeizedUsdCents: '68426162619',
  bonusUsdCents: '10272679531',
};

describe('useGetLiquidatorsLeaderboard', () => {
  it('keeps the rows of the previous period while the next one loads', async () => {
    (restService as Mock).mockResolvedValueOnce({ data: { chainId: '97', leaderboard: [row] } });

    let fromMs = 1_000;
    const { result, rerender } = renderHook(
      () => useGetLiquidatorsLeaderboard({ limit: 10, fromMs }),
      { queryClient: new QueryClient({ defaultOptions: { queries: { retry: false } } }) },
    );

    await waitFor(() => expect(result.current.data).toHaveLength(1));

    let resolveNextPeriod: (response: unknown) => void = () => {};
    (restService as Mock).mockReturnValueOnce(
      new Promise(resolve => {
        resolveNextPeriod = resolve;
      }),
    );
    fromMs = 2_000;
    rerender();

    expect(result.current.isLoading).toBe(false);
    expect(result.current.data).toHaveLength(1);

    resolveNextPeriod({ data: { chainId: '97', leaderboard: [] } });

    await waitFor(() => expect(result.current.data).toHaveLength(0));
  });
});
