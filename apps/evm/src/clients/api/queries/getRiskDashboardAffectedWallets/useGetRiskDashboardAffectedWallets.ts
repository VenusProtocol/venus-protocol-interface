import { type QueryObserverOptions, useQuery } from '@tanstack/react-query';

import FunctionKey from 'constants/functionKey';
import { useChainId } from 'libs/wallet';
import type { ChainId } from 'types';
import {
  type GetRiskDashboardAffectedWalletsInput,
  type GetRiskDashboardAffectedWalletsResponse,
  getRiskDashboardAffectedWallets,
} from '.';

export type UseGetRiskDashboardAffectedWalletsInput = Omit<
  GetRiskDashboardAffectedWalletsInput,
  'chainId'
>;

export type UseGetRiskDashboardAffectedWalletsQueryKey = [
  FunctionKey.GET_RISK_DASHBOARD_AFFECTED_WALLETS,
  UseGetRiskDashboardAffectedWalletsInput & { chainId: ChainId },
];

type Options = QueryObserverOptions<
  GetRiskDashboardAffectedWalletsResponse,
  Error,
  GetRiskDashboardAffectedWalletsResponse,
  GetRiskDashboardAffectedWalletsResponse,
  UseGetRiskDashboardAffectedWalletsQueryKey
>;

export const useGetRiskDashboardAffectedWallets = (
  input: UseGetRiskDashboardAffectedWalletsInput,
  options?: Partial<Options>,
) => {
  const { chainId } = useChainId();

  return useQuery({
    queryKey: [FunctionKey.GET_RISK_DASHBOARD_AFFECTED_WALLETS, { chainId, ...input }],
    queryFn: () => getRiskDashboardAffectedWallets({ chainId, ...input }),
    ...options,
  });
};
