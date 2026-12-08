import { type QueryObserverOptions, useQuery } from '@tanstack/react-query';

import FunctionKey from 'constants/functionKey';
import { useChainId } from 'libs/wallet';
import type { ChainId } from 'types';
import {
  type GetLiquidationsDistributionOutput,
  type LiquidationsDistributionAxis,
  getLiquidationsDistribution,
} from '.';

export type UseGetLiquidationsDistributionQueryKey = [
  FunctionKey.GET_LIQUIDATIONS_DISTRIBUTION,
  { chainId: ChainId; by: LiquidationsDistributionAxis; fromMs?: number },
];

type Options = QueryObserverOptions<
  GetLiquidationsDistributionOutput,
  Error,
  GetLiquidationsDistributionOutput,
  GetLiquidationsDistributionOutput,
  UseGetLiquidationsDistributionQueryKey
>;

export const useGetLiquidationsDistribution = (
  { by, fromMs }: { by: LiquidationsDistributionAxis; fromMs?: number },
  options?: Partial<Options>,
) => {
  const { chainId } = useChainId();

  return useQuery({
    queryKey: [FunctionKey.GET_LIQUIDATIONS_DISTRIBUTION, { chainId, by, fromMs }],
    queryFn: () => getLiquidationsDistribution({ chainId, by, fromMs }),
    ...options,
  });
};
