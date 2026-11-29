import { type QueryObserverOptions, useQuery } from '@tanstack/react-query';
import type { Address } from 'viem';

import FunctionKey from 'constants/functionKey';
import { useChainId } from 'libs/wallet';
import type { ChainId } from 'types';

import { type GetSmartDcaPlansOutput, getSmartDcaPlans } from '..';
import { useGetSmartDcaPairs } from '../../getSmartDcaPairs/useGetSmartDcaPairs';

export type UseGetSmartDcaPlansQueryKey = [
  FunctionKey.GET_SMART_DCA_PLANS,
  { chainId: ChainId; accountAddress?: Address },
];

type Options = QueryObserverOptions<
  GetSmartDcaPlansOutput,
  Error,
  GetSmartDcaPlansOutput,
  GetSmartDcaPlansOutput,
  UseGetSmartDcaPlansQueryKey
>;

export interface UseGetSmartDcaPlansInput {
  accountAddress?: Address;
}

export const useGetSmartDcaPlans = (
  { accountAddress }: UseGetSmartDcaPlansInput,
  options?: Partial<Options>,
) => {
  const { chainId } = useChainId();
  const { data: getSmartDcaPairsData } = useGetSmartDcaPairs();
  const pairs = getSmartDcaPairsData?.pairs;

  return useQuery({
    queryKey: [FunctionKey.GET_SMART_DCA_PLANS, { chainId, accountAddress }],
    queryFn: () => getSmartDcaPlans({ pairs: pairs ?? [] }),
    ...options,
    enabled: (options?.enabled === undefined || options?.enabled) && !!accountAddress && !!pairs,
  });
};
