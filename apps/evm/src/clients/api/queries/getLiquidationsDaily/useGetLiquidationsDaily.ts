import { type QueryObserverOptions, useQuery } from '@tanstack/react-query';

import FunctionKey from 'constants/functionKey';
import { useChainId } from 'libs/wallet';
import type { ChainId } from 'types';
import { type GetLiquidationsDailyResponse, getLiquidationsDaily } from '.';

export type UseGetLiquidationsDailyQueryKey = [
  FunctionKey.GET_LIQUIDATIONS_DAILY,
  { chainId: ChainId; fromMs?: number },
];

type Options = QueryObserverOptions<
  GetLiquidationsDailyResponse,
  Error,
  GetLiquidationsDailyResponse,
  GetLiquidationsDailyResponse,
  UseGetLiquidationsDailyQueryKey
>;

export const useGetLiquidationsDaily = (
  { fromMs }: { fromMs?: number },
  options?: Partial<Options>,
) => {
  const { chainId } = useChainId();

  return useQuery({
    queryKey: [FunctionKey.GET_LIQUIDATIONS_DAILY, { chainId, fromMs }],
    queryFn: () => getLiquidationsDaily({ chainId, fromMs }),
    ...options,
  });
};
