import { type QueryObserverOptions, useQuery } from '@tanstack/react-query';
import type { Address } from 'viem';

import FunctionKey from 'constants/functionKey';
import { useChainId } from 'libs/wallet';
import type { ChainId } from 'types';
import { callOrThrow } from 'utilities';

import { generatePseudoRandomRefetchInterval } from 'utilities/generatePseudoRandomRefetchInterval';
import { type GetSmartDcaPlansOutput, getSmartDcaPlans } from '..';
import {
  type SmartDcaPlansOutput,
  formatToSmartDcaPlansOutput,
} from '../../getSmartDca/formatToSmartDcaPlansOutput';
import { useGetSmartDcaPairs } from '../../getSmartDcaPairs/useGetSmartDcaPairs';

const refetchInterval = generatePseudoRandomRefetchInterval();

export type UseGetSmartDcaPlansQueryKey = [
  FunctionKey.GET_SMART_DCA_PLANS,
  { chainId: ChainId; accountAddress?: Address },
];

type Options = QueryObserverOptions<
  GetSmartDcaPlansOutput,
  Error,
  SmartDcaPlansOutput,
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
  const pairs = getSmartDcaPairsData?.allPairs;

  return useQuery({
    queryKey: [FunctionKey.GET_SMART_DCA_PLANS, { chainId, accountAddress }],
    queryFn: () =>
      callOrThrow({ accountAddress }, params => getSmartDcaPlans({ chainId, ...params })),
    select: response => formatToSmartDcaPlansOutput({ response, pairs }),
    refetchInterval,
    ...options,
    enabled: (options?.enabled === undefined || options?.enabled) && !!accountAddress,
  });
};
