import { type QueryObserverOptions, useQuery } from '@tanstack/react-query';

import FunctionKey from 'constants/functionKey';
import { useChainId } from 'libs/wallet';
import type { ChainId } from 'types';
import { getPeriodStartMs } from 'utilities';
import { type GetLiquidationsSummaryResponse, getLiquidationsSummary } from '.';

export type UseGetLiquidationsSummaryQueryKey = [
  FunctionKey.GET_LIQUIDATIONS_SUMMARY,
  { chainId: ChainId; periodDays?: number },
];

type Options = QueryObserverOptions<
  GetLiquidationsSummaryResponse,
  Error,
  GetLiquidationsSummaryResponse,
  GetLiquidationsSummaryResponse,
  UseGetLiquidationsSummaryQueryKey
>;

export const useGetLiquidationsSummary = (
  { periodDays }: { periodDays?: number },
  options?: Partial<Options>,
) => {
  const { chainId } = useChainId();

  return useQuery({
    queryKey: [FunctionKey.GET_LIQUIDATIONS_SUMMARY, { chainId, periodDays }],
    // Compute the start at each request, so a refetch gets the full period
    queryFn: () =>
      getLiquidationsSummary({
        chainId,
        fromMs: getPeriodStartMs({ days: periodDays, nowMs: Date.now() }),
      }),
    ...options,
  });
};
