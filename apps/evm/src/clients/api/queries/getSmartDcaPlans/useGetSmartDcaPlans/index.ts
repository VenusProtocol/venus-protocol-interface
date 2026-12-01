import { type QueryObserverOptions, useQuery } from '@tanstack/react-query';
import type { Address } from 'viem';

import FunctionKey from 'constants/functionKey';
import { useChainId } from 'libs/wallet';
import type { ChainId } from 'types';
import { callOrThrow } from 'utilities';

import { generatePseudoRandomRefetchInterval } from 'utilities/generatePseudoRandomRefetchInterval';
import { type GetSmartDcaPlansOutput, getSmartDcaPlans } from '..';
import { useGetSmartDcaPairs } from '../../getSmartDcaPairs/useGetSmartDcaPairs';

const refetchInterval = generatePseudoRandomRefetchInterval();

export type UseGetSmartDcaPlansQueryKey = [
  FunctionKey.GET_SMART_DCA_PLANS,
  { chainId: ChainId; accountAddress?: Address; pairsUpdatedAt: number },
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
  const { data: getSmartDcaPairsData, dataUpdatedAt: pairsUpdatedAt } = useGetSmartDcaPairs();
  const pairs = getSmartDcaPairsData?.allPairs;

  return useQuery({
    queryKey: [FunctionKey.GET_SMART_DCA_PLANS, { chainId, accountAddress, pairsUpdatedAt }],
    queryFn: () =>
      callOrThrow({ accountAddress, pairs }, params => getSmartDcaPlans({ chainId, ...params })),
    placeholderData: (previousData, previousQuery) =>
      previousQuery?.queryKey[1].accountAddress === accountAddress &&
      previousQuery?.queryKey[1].chainId === chainId
        ? previousData
        : undefined,
    refetchInterval,
    ...options,
    enabled: (options?.enabled === undefined || options?.enabled) && !!accountAddress && !!pairs,
  });
};
