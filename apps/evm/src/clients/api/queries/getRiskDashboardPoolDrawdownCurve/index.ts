import type { ChainId } from 'types';
import type { Address } from 'viem';
import { fetchRiskDashboard } from '../fetchRiskDashboard';
import type {
  ApiRiskDashboardDrawdownPoint,
  ApiRiskDashboardScenario,
} from '../getRiskDashboardDrawdownCurve';
import type { ApiRiskDashboardAsOf } from '../getRiskDashboardMarketAggregates';

export interface ApiRiskDashboardPoolDrawdownCurve {
  comptrollerAddress: Address;
  emodePoolId: string;
  points: ApiRiskDashboardDrawdownPoint[];
}

export interface GetRiskDashboardPoolDrawdownCurveInput {
  chainId: ChainId;
  scenario: ApiRiskDashboardScenario;
}

export interface GetRiskDashboardPoolDrawdownCurveResponse {
  chainId: string;
  scenario: ApiRiskDashboardScenario;
  asOf: ApiRiskDashboardAsOf | null;
  pools: ApiRiskDashboardPoolDrawdownCurve[];
}

export const getRiskDashboardPoolDrawdownCurve = ({
  chainId,
  scenario,
}: GetRiskDashboardPoolDrawdownCurveInput) =>
  fetchRiskDashboard<GetRiskDashboardPoolDrawdownCurveResponse>({
    endpoint: '/risk-dashboard/pool-drawdown-curve',
    chainId,
    params: { scenario },
  });
