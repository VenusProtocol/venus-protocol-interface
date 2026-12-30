import { type QueryObserverOptions, useQuery } from '@tanstack/react-query';

import FunctionKey from 'constants/functionKey';
import { useChainId } from 'libs/wallet';
import type { ChainId } from 'types';
import { getPeriodStartMs } from 'utilities';
import { type LiquidatorLeaderboardRow, getLiquidatorsLeaderboard } from '.';

export type UseGetLiquidatorsLeaderboardQueryKey = [
  FunctionKey.GET_LIQUIDATORS_LEADERBOARD,
  { chainId: ChainId; limit: number; periodDays?: number },
];

type Options = QueryObserverOptions<
  LiquidatorLeaderboardRow[],
  Error,
  LiquidatorLeaderboardRow[],
  LiquidatorLeaderboardRow[],
  UseGetLiquidatorsLeaderboardQueryKey
>;

export const useGetLiquidatorsLeaderboard = (
  { limit, periodDays }: { limit: number; periodDays?: number },
  options?: Partial<Options>,
) => {
  const { chainId } = useChainId();

  return useQuery({
    queryKey: [FunctionKey.GET_LIQUIDATORS_LEADERBOARD, { chainId, limit, periodDays }],
    // Compute the start at each request, so a refetch gets the full period
    queryFn: () =>
      getLiquidatorsLeaderboard({
        chainId,
        limit,
        fromMs: getPeriodStartMs({ days: periodDays, nowMs: Date.now() }),
      }),
    // Do not keep rows of a different chain, because their links go to the wrong explorer
    placeholderData: (previousData, previousQuery) =>
      previousQuery?.queryKey[1].chainId === chainId ? previousData : undefined,
    ...options,
  });
};
