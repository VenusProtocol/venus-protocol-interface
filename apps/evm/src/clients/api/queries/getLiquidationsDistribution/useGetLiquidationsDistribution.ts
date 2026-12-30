import { type QueryObserverOptions, useQuery } from '@tanstack/react-query';

import FunctionKey from 'constants/functionKey';
import { useChainId } from 'libs/wallet';
import type { ChainId } from 'types';
import { getPeriodStartMs } from 'utilities';
import {
  type GetLiquidationsDistributionOutput,
  type LiquidationsDistributionAxis,
  getLiquidationsDistribution,
} from '.';

export type UseGetLiquidationsDistributionQueryKey = [
  FunctionKey.GET_LIQUIDATIONS_DISTRIBUTION,
  { chainId: ChainId; by: LiquidationsDistributionAxis; periodDays?: number },
];

type Options = QueryObserverOptions<
  GetLiquidationsDistributionOutput,
  Error,
  GetLiquidationsDistributionOutput,
  GetLiquidationsDistributionOutput,
  UseGetLiquidationsDistributionQueryKey
>;

export const useGetLiquidationsDistribution = (
  { by, periodDays }: { by: LiquidationsDistributionAxis; periodDays?: number },
  options?: Partial<Options>,
) => {
  const { chainId } = useChainId();

  return useQuery({
    queryKey: [FunctionKey.GET_LIQUIDATIONS_DISTRIBUTION, { chainId, by, periodDays }],
    // Compute the start at each request, so a refetch gets the full period
    queryFn: () =>
      getLiquidationsDistribution({
        chainId,
        by,
        fromMs: getPeriodStartMs({ days: periodDays, nowMs: Date.now() }),
      }),
    ...options,
  });
};
