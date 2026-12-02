import { type QueryObserverOptions, useQuery } from '@tanstack/react-query';

import FunctionKey from 'constants/functionKey';
import { useChainId } from 'libs/wallet';
import type { ChainId } from 'types';
import { type GetLiquidationsSummaryResponse, getLiquidationsSummary } from '.';

export type UseGetLiquidationsSummaryQueryKey = [
  FunctionKey.GET_LIQUIDATIONS_SUMMARY,
  { chainId: ChainId; fromMs?: number },
];

type Options = QueryObserverOptions<
  GetLiquidationsSummaryResponse,
  Error,
  GetLiquidationsSummaryResponse,
  GetLiquidationsSummaryResponse,
  UseGetLiquidationsSummaryQueryKey
>;

export const useGetLiquidationsSummary = (
  { fromMs }: { fromMs?: number },
  options?: Partial<Options>,
) => {
  const { chainId } = useChainId();

  return useQuery({
    queryKey: [FunctionKey.GET_LIQUIDATIONS_SUMMARY, { chainId, fromMs }],
    queryFn: () => getLiquidationsSummary({ chainId, fromMs }),
    ...options,
  });
};
