import { type QueryObserverOptions, useQuery } from '@tanstack/react-query';

import FunctionKey from 'constants/functionKey';
import { useChainId } from 'libs/wallet';
import type { ChainId } from 'types';
import {
  type GetRiskDashboardCollateralAttributionResponse,
  getRiskDashboardCollateralAttribution,
} from '.';

export type UseGetRiskDashboardCollateralAttributionQueryKey = [
  FunctionKey.GET_RISK_DASHBOARD_COLLATERAL_ATTRIBUTION,
  { chainId: ChainId },
];

type Options = QueryObserverOptions<
  GetRiskDashboardCollateralAttributionResponse,
  Error,
  GetRiskDashboardCollateralAttributionResponse,
  GetRiskDashboardCollateralAttributionResponse,
  UseGetRiskDashboardCollateralAttributionQueryKey
>;

export const useGetRiskDashboardCollateralAttribution = (options?: Partial<Options>) => {
  const { chainId } = useChainId();

  return useQuery({
    queryKey: [FunctionKey.GET_RISK_DASHBOARD_COLLATERAL_ATTRIBUTION, { chainId }],
    queryFn: () => getRiskDashboardCollateralAttribution({ chainId }),
    ...options,
  });
};
