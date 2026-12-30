import { type QueryObserverOptions, useQuery } from '@tanstack/react-query';

import FunctionKey from 'constants/functionKey';
import { useChainId } from 'libs/wallet';
import type { ChainId } from 'types';
import { getPeriodStartMs } from 'utilities';
import { type GetLiquidationEventsOutput, getLiquidationEvents } from '.';

export interface UseGetLiquidationEventsInput {
  page: number;
  limit: number;
  periodDays?: number;
}

export type UseGetLiquidationEventsQueryKey = [
  FunctionKey.GET_LIQUIDATION_EVENTS,
  UseGetLiquidationEventsInput & { chainId: ChainId },
];

type Options = QueryObserverOptions<
  GetLiquidationEventsOutput,
  Error,
  GetLiquidationEventsOutput,
  GetLiquidationEventsOutput,
  UseGetLiquidationEventsQueryKey
>;

export const useGetLiquidationEvents = (
  { page, limit, periodDays }: UseGetLiquidationEventsInput,
  options?: Partial<Options>,
) => {
  const { chainId } = useChainId();

  return useQuery({
    queryKey: [FunctionKey.GET_LIQUIDATION_EVENTS, { chainId, page, limit, periodDays }],
    // Compute the start at each request, so a refetch gets the full period
    queryFn: () =>
      getLiquidationEvents({
        chainId,
        page,
        limit,
        fromMs: getPeriodStartMs({ days: periodDays, nowMs: Date.now() }),
      }),
    // Do not keep rows of a different chain, because their links go to the wrong explorer
    placeholderData: (previousData, previousQuery) =>
      previousQuery?.queryKey[1].chainId === chainId ? previousData : undefined,
    ...options,
  });
};
