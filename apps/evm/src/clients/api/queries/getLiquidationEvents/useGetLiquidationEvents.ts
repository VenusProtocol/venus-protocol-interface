import { type QueryObserverOptions, keepPreviousData, useQuery } from '@tanstack/react-query';

import FunctionKey from 'constants/functionKey';
import { useChainId } from 'libs/wallet';
import type { ChainId } from 'types';
import { type GetLiquidationEventsOutput, getLiquidationEvents } from '.';

export interface UseGetLiquidationEventsInput {
  page: number;
  limit: number;
  fromMs?: number;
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
  { page, limit, fromMs }: UseGetLiquidationEventsInput,
  options?: Partial<Options>,
) => {
  const { chainId } = useChainId();

  return useQuery({
    queryKey: [FunctionKey.GET_LIQUIDATION_EVENTS, { chainId, page, limit, fromMs }],
    queryFn: () => getLiquidationEvents({ chainId, page, limit, fromMs }),
    placeholderData: keepPreviousData,
    ...options,
  });
};
