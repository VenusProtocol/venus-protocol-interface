import { type QueryObserverOptions, useQuery } from '@tanstack/react-query';

import FunctionKey from 'constants/functionKey';
import { useChainId } from 'libs/wallet';
import type { ChainId } from 'types';
import {
  type GetLiquidityHubStressInput,
  type GetLiquidityHubStressResponse,
  getLiquidityHubStress,
} from '.';

export type UseGetLiquidityHubStressInput = Omit<GetLiquidityHubStressInput, 'chainId'>;

export type UseGetLiquidityHubStressQueryKey = [
  FunctionKey.GET_LIQUIDITY_HUB_STRESS,
  UseGetLiquidityHubStressInput & { chainId: ChainId },
];

type Options = QueryObserverOptions<
  GetLiquidityHubStressResponse,
  Error,
  GetLiquidityHubStressResponse,
  GetLiquidityHubStressResponse,
  UseGetLiquidityHubStressQueryKey
>;

export const useGetLiquidityHubStress = (
  input: UseGetLiquidityHubStressInput,
  options?: Partial<Options>,
) => {
  const { chainId } = useChainId();

  return useQuery({
    queryKey: [FunctionKey.GET_LIQUIDITY_HUB_STRESS, { chainId, ...input }],
    queryFn: () => getLiquidityHubStress({ chainId, ...input }),
    ...options,
  });
};
