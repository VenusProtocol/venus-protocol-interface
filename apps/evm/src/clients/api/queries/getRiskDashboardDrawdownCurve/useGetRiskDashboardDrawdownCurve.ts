import { type QueryObserverOptions, useQuery } from '@tanstack/react-query';

import FunctionKey from 'constants/functionKey';
import { useChainId } from 'libs/wallet';
import type { ChainId } from 'types';
import {
  type GetRiskDashboardDrawdownCurveInput,
  type GetRiskDashboardDrawdownCurveResponse,
  getRiskDashboardDrawdownCurve,
} from '.';

export type UseGetRiskDashboardDrawdownCurveInput = Omit<
  GetRiskDashboardDrawdownCurveInput,
  'chainId'
>;

export type UseGetRiskDashboardDrawdownCurveQueryKey = [
  FunctionKey.GET_RISK_DASHBOARD_DRAWDOWN_CURVE,
  UseGetRiskDashboardDrawdownCurveInput & { chainId: ChainId },
];

type Options = QueryObserverOptions<
  GetRiskDashboardDrawdownCurveResponse,
  Error,
  GetRiskDashboardDrawdownCurveResponse,
  GetRiskDashboardDrawdownCurveResponse,
  UseGetRiskDashboardDrawdownCurveQueryKey
>;

export const useGetRiskDashboardDrawdownCurve = (
  input: UseGetRiskDashboardDrawdownCurveInput,
  options?: Partial<Options>,
) => {
  const { chainId } = useChainId();

  return useQuery({
    queryKey: [FunctionKey.GET_RISK_DASHBOARD_DRAWDOWN_CURVE, { chainId, ...input }],
    queryFn: () => getRiskDashboardDrawdownCurve({ chainId, ...input }),
    ...options,
  });
};
