import { type QueryObserverOptions, useQuery } from '@tanstack/react-query';

import FunctionKey from 'constants/functionKey';
import { useChainId } from 'libs/wallet';
import type { ChainId } from 'types';
import { getPeriodStartMs } from 'utilities';
import {
  type GetLiquidationsDailyResponse,
  type LiquidationsInterval,
  getLiquidationsDaily,
} from '.';

export type UseGetLiquidationsDailyQueryKey = [
  FunctionKey.GET_LIQUIDATIONS_DAILY,
  { chainId: ChainId; periodDays?: number; interval?: LiquidationsInterval },
];

type Options = QueryObserverOptions<
  GetLiquidationsDailyResponse,
  Error,
  GetLiquidationsDailyResponse,
  GetLiquidationsDailyResponse,
  UseGetLiquidationsDailyQueryKey
>;

export const useGetLiquidationsDaily = (
  { periodDays, interval }: { periodDays?: number; interval?: LiquidationsInterval },
  options?: Partial<Options>,
) => {
  const { chainId } = useChainId();

  return useQuery({
    queryKey: [FunctionKey.GET_LIQUIDATIONS_DAILY, { chainId, periodDays, interval }],
    // Compute the start at each request, so a refetch gets the full period
    queryFn: () =>
      getLiquidationsDaily({
        chainId,
        fromMs: getPeriodStartMs({ days: periodDays, nowMs: Date.now() }),
        interval,
      }),
    ...options,
  });
};
