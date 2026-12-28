import { type QueryObserverOptions, useQuery } from '@tanstack/react-query';

import FunctionKey from 'constants/functionKey';
import { useChainId, usePublicClient } from 'libs/wallet';
import type { ChainId } from 'types';
import { generatePseudoRandomRefetchInterval } from 'utilities/generatePseudoRandomRefetchInterval';
import { type GetGasPriceOutput, getGasPrice } from '.';

export type UseGetGasPriceQueryKey = [FunctionKey.GET_GAS_PRICE, { chainId: ChainId }];

type Options = QueryObserverOptions<
  GetGasPriceOutput,
  Error,
  GetGasPriceOutput,
  GetGasPriceOutput,
  UseGetGasPriceQueryKey
>;

const refetchInterval = generatePseudoRandomRefetchInterval();

export const useGetGasPrice = (options?: Partial<Options>) => {
  const { chainId } = useChainId();
  const { publicClient } = usePublicClient();

  return useQuery({
    queryKey: [FunctionKey.GET_GAS_PRICE, { chainId }],
    queryFn: () => getGasPrice({ publicClient }),
    refetchInterval,
    ...options,
  });
};
