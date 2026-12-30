import { type QueryObserverOptions, keepPreviousData, useQuery } from '@tanstack/react-query';

import FunctionKey from 'constants/functionKey';
import { useChainId } from 'libs/wallet';
import type { ChainId } from 'types';
import { type LiquidatorLeaderboardRow, getLiquidatorsLeaderboard } from '.';

export type UseGetLiquidatorsLeaderboardQueryKey = [
  FunctionKey.GET_LIQUIDATORS_LEADERBOARD,
  { chainId: ChainId; limit: number; fromMs?: number },
];

type Options = QueryObserverOptions<
  LiquidatorLeaderboardRow[],
  Error,
  LiquidatorLeaderboardRow[],
  LiquidatorLeaderboardRow[],
  UseGetLiquidatorsLeaderboardQueryKey
>;

export const useGetLiquidatorsLeaderboard = (
  { limit, fromMs }: { limit: number; fromMs?: number },
  options?: Partial<Options>,
) => {
  const { chainId } = useChainId();

  return useQuery({
    queryKey: [FunctionKey.GET_LIQUIDATORS_LEADERBOARD, { chainId, limit, fromMs }],
    queryFn: () => getLiquidatorsLeaderboard({ chainId, limit, fromMs }),
    placeholderData: keepPreviousData,
    ...options,
  });
};
