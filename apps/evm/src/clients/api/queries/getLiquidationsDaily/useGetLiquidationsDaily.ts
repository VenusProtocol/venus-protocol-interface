import { type QueryObserverOptions, useQuery } from '@tanstack/react-query';

import FunctionKey from 'constants/functionKey';
import { useChainId } from 'libs/wallet';
import type { ChainId } from 'types';
import {
  type GetLiquidationsDailyResponse,
  type LiquidationsInterval,
  getLiquidationsDaily,
} from '.';

export type UseGetLiquidationsDailyQueryKey = [
  FunctionKey.GET_LIQUIDATIONS_DAILY,
  { chainId: ChainId; fromMs?: number; interval?: LiquidationsInterval },
];

type Options = QueryObserverOptions<
  GetLiquidationsDailyResponse,
  Error,
  GetLiquidationsDailyResponse,
  GetLiquidationsDailyResponse,
  UseGetLiquidationsDailyQueryKey
>;

export const useGetLiquidationsDaily = (
  { fromMs, interval }: { fromMs?: number; interval?: LiquidationsInterval },
  options?: Partial<Options>,
) => {
  const { chainId } = useChainId();

  return useQuery({
    queryKey: [FunctionKey.GET_LIQUIDATIONS_DAILY, { chainId, fromMs, interval }],
    queryFn: () => getLiquidationsDaily({ chainId, fromMs, interval }),
    ...options,
  });
};
