import { type QueryObserverOptions, useQuery } from '@tanstack/react-query';
import type { Address } from 'viem';

import FunctionKey from 'constants/functionKey';
import { useChainId } from 'libs/wallet';
import type { ChainId } from 'types';

import { type GetSmartDcaPlanOutput, getSmartDcaPlan } from '..';
import { useGetSmartDcaPairs } from '../../getSmartDcaPairs/useGetSmartDcaPairs';

export type UseGetSmartDcaPlanQueryKey = [
  FunctionKey.GET_SMART_DCA_PLAN,
  { chainId: ChainId; accountAddress?: Address; planId: string },
];

type Options = QueryObserverOptions<
  GetSmartDcaPlanOutput,
  Error,
  GetSmartDcaPlanOutput,
  GetSmartDcaPlanOutput,
  UseGetSmartDcaPlanQueryKey
>;

export interface UseGetSmartDcaPlanInput {
  accountAddress?: Address;
  planId: string;
}

export const useGetSmartDcaPlan = (
  { accountAddress, planId }: UseGetSmartDcaPlanInput,
  options?: Partial<Options>,
) => {
  const { chainId } = useChainId();
  const { data: getSmartDcaPairsData } = useGetSmartDcaPairs();
  const pairs = getSmartDcaPairsData?.pairs;

  return useQuery({
    queryKey: [FunctionKey.GET_SMART_DCA_PLAN, { chainId, accountAddress, planId }],
    queryFn: () => getSmartDcaPlan({ planId, pairs: pairs ?? [] }),
    ...options,
    enabled: (options?.enabled === undefined || options?.enabled) && !!accountAddress && !!pairs,
  });
};
