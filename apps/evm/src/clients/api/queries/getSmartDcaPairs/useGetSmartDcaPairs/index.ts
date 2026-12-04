import { type QueryObserverOptions, useQuery } from '@tanstack/react-query';

import FunctionKey from 'constants/functionKey';
import { useIsFeatureEnabled } from 'hooks/useIsFeatureEnabled';
import { useGetTokens } from 'libs/tokens';
import { useChainId } from 'libs/wallet';
import type { ChainId } from 'types';

import { generatePseudoRandomRefetchInterval } from 'utilities/generatePseudoRandomRefetchInterval';
import { type GetSmartDcaPairsOutput, getSmartDcaPairs } from '..';

const refetchInterval = generatePseudoRandomRefetchInterval();

export type UseGetSmartDcaPairsQueryKey = [FunctionKey.GET_SMART_DCA_PAIRS, { chainId: ChainId }];

type Options = QueryObserverOptions<
  GetSmartDcaPairsOutput,
  Error,
  GetSmartDcaPairsOutput,
  GetSmartDcaPairsOutput,
  UseGetSmartDcaPairsQueryKey
>;

export const useGetSmartDcaPairs = (options?: Partial<Options>) => {
  const { chainId } = useChainId();
  const tokens = useGetTokens({ chainId });
  const isSmartDcaEnabled = useIsFeatureEnabled({ name: 'smartDca' });

  return useQuery({
    queryKey: [FunctionKey.GET_SMART_DCA_PAIRS, { chainId }],
    queryFn: () => getSmartDcaPairs({ chainId, tokens }),
    refetchInterval,
    ...options,
    enabled: (options?.enabled === undefined || options?.enabled) && isSmartDcaEnabled,
  });
};
