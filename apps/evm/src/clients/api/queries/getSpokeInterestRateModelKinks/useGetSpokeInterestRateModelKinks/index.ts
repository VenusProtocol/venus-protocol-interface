import { type QueryObserverOptions, useQuery } from '@tanstack/react-query';

import {
  type GetSpokeInterestRateModelKinksOutput,
  getSpokeInterestRateModelKinks,
} from 'clients/api/queries/getSpokeInterestRateModelKinks';
import FunctionKey from 'constants/functionKey';
import { useChainId, usePublicClient } from 'libs/wallet';
import type { ChainId } from 'types';
import type { Address } from 'viem';

export interface UseGetSpokeInterestRateModelKinksInput {
  vTokenAddresses: Address[];
}

export type UseGetSpokeInterestRateModelKinksQueryKey = [
  FunctionKey.GET_SPOKE_INTEREST_RATE_MODEL_KINKS,
  UseGetSpokeInterestRateModelKinksInput & { chainId: ChainId },
];

type Options = QueryObserverOptions<
  GetSpokeInterestRateModelKinksOutput,
  Error,
  GetSpokeInterestRateModelKinksOutput,
  GetSpokeInterestRateModelKinksOutput,
  UseGetSpokeInterestRateModelKinksQueryKey
>;

export const useGetSpokeInterestRateModelKinks = (
  { vTokenAddresses }: UseGetSpokeInterestRateModelKinksInput,
  options?: Partial<Options>,
) => {
  const { chainId } = useChainId();
  const { publicClient } = usePublicClient();

  return useQuery({
    queryKey: [FunctionKey.GET_SPOKE_INTEREST_RATE_MODEL_KINKS, { vTokenAddresses, chainId }],
    queryFn: () => getSpokeInterestRateModelKinks({ publicClient, vTokenAddresses }),
    ...options,
    enabled: (options?.enabled === undefined || options?.enabled) && vTokenAddresses.length > 0,
  });
};
