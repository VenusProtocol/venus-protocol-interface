import { type QueryObserverOptions, useQuery } from '@tanstack/react-query';

import FunctionKey from 'constants/functionKey';
import { useChainId } from 'libs/wallet';
import type { ChainId } from 'types';
import {
  type GetRiskDashboardPoolDrawdownCurveInput,
  type GetRiskDashboardPoolDrawdownCurveResponse,
  getRiskDashboardPoolDrawdownCurve,
} from '.';

export type UseGetRiskDashboardPoolDrawdownCurveInput = Omit<
  GetRiskDashboardPoolDrawdownCurveInput,
  'chainId'
>;

export type UseGetRiskDashboardPoolDrawdownCurveQueryKey = [
  FunctionKey.GET_RISK_DASHBOARD_POOL_DRAWDOWN_CURVE,
  UseGetRiskDashboardPoolDrawdownCurveInput & { chainId: ChainId },
];

type Options = QueryObserverOptions<
  GetRiskDashboardPoolDrawdownCurveResponse,
  Error,
  GetRiskDashboardPoolDrawdownCurveResponse,
  GetRiskDashboardPoolDrawdownCurveResponse,
  UseGetRiskDashboardPoolDrawdownCurveQueryKey
>;

export const useGetRiskDashboardPoolDrawdownCurve = (
  input: UseGetRiskDashboardPoolDrawdownCurveInput,
  options?: Partial<Options>,
) => {
  const { chainId } = useChainId();

  return useQuery({
    queryKey: [FunctionKey.GET_RISK_DASHBOARD_POOL_DRAWDOWN_CURVE, { chainId, ...input }],
    queryFn: () => getRiskDashboardPoolDrawdownCurve({ chainId, ...input }),
    ...options,
  });
};
