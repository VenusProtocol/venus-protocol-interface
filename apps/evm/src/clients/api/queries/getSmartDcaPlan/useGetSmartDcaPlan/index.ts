import { type QueryObserverOptions, useQuery } from '@tanstack/react-query';
import type { Address } from 'viem';

import FunctionKey from 'constants/functionKey';
import { useChainId } from 'libs/wallet';
import type { ChainId } from 'types';
import { callOrThrow } from 'utilities';

import { generatePseudoRandomRefetchInterval } from 'utilities/generatePseudoRandomRefetchInterval';
import { type GetSmartDcaPlanOutput, getSmartDcaPlan } from '..';
import { useGetSmartDcaPairs } from '../../getSmartDcaPairs/useGetSmartDcaPairs';

const refetchInterval = generatePseudoRandomRefetchInterval();

export type UseGetSmartDcaPlanQueryKey = [
  FunctionKey.GET_SMART_DCA_PLAN,
  { chainId: ChainId; accountAddress?: Address; planId: string; pairsUpdatedAt: number },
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
  const { data: getSmartDcaPairsData, dataUpdatedAt: pairsUpdatedAt } = useGetSmartDcaPairs();
  const pairs = getSmartDcaPairsData?.allPairs;

  return useQuery({
    queryKey: [FunctionKey.GET_SMART_DCA_PLAN, { chainId, accountAddress, planId, pairsUpdatedAt }],
    queryFn: () =>
      callOrThrow({ accountAddress, pairs }, params =>
        getSmartDcaPlan({ chainId, planId, ...params }),
      ),
    placeholderData: (previousData, previousQuery) =>
      previousQuery?.queryKey[1].accountAddress === accountAddress &&
      previousQuery?.queryKey[1].chainId === chainId
        ? previousData
        : undefined,
    refetchInterval: query =>
      query.state.data && !query.state.data.plan ? false : refetchInterval,
    ...options,
    enabled: (options?.enabled === undefined || options?.enabled) && !!accountAddress && !!pairs,
  });
};
