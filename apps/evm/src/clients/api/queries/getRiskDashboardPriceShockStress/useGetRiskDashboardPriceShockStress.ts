import { type QueryObserverOptions, useQuery } from '@tanstack/react-query';

import FunctionKey from 'constants/functionKey';
import { useChainId } from 'libs/wallet';
import type { ChainId } from 'types';
import {
  type GetRiskDashboardPriceShockStressInput,
  type GetRiskDashboardPriceShockStressResponse,
  getRiskDashboardPriceShockStress,
} from '.';

export type UseGetRiskDashboardPriceShockStressInput = Omit<
  GetRiskDashboardPriceShockStressInput,
  'chainId'
>;

export type UseGetRiskDashboardPriceShockStressQueryKey = [
  FunctionKey.GET_RISK_DASHBOARD_PRICE_SHOCK_STRESS,
  UseGetRiskDashboardPriceShockStressInput & { chainId: ChainId },
];

type Options = QueryObserverOptions<
  GetRiskDashboardPriceShockStressResponse,
  Error,
  GetRiskDashboardPriceShockStressResponse,
  GetRiskDashboardPriceShockStressResponse,
  UseGetRiskDashboardPriceShockStressQueryKey
>;

export const useGetRiskDashboardPriceShockStress = (
  input: UseGetRiskDashboardPriceShockStressInput,
  options?: Partial<Options>,
) => {
  const { chainId } = useChainId();

  return useQuery({
    queryKey: [FunctionKey.GET_RISK_DASHBOARD_PRICE_SHOCK_STRESS, { chainId, ...input }],
    queryFn: () => getRiskDashboardPriceShockStress({ chainId, ...input }),
    ...options,
  });
};
