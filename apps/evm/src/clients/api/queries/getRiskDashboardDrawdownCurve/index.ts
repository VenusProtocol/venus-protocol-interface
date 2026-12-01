import type { ChainId } from 'types';
import { fetchRiskDashboard } from '../fetchRiskDashboard';
import type { ApiRiskDashboardAssetClass } from '../getRiskDashboardCollateralAttribution';
import type { ApiRiskDashboardAsOf } from '../getRiskDashboardMarketAggregates';

export type ApiRiskDashboardScenario = 'all' | ApiRiskDashboardAssetClass;

export interface ApiRiskDashboardDrawdownPoint {
  drawdownRatio: number;
  eligibleWalletCount: number;
  atRiskWalletCount: number;
  collateralAtRiskUsdCents: string;
  eligibleDebtUsdCents: string;
  estimatedBadDebtUsdCents: string;
}

export interface GetRiskDashboardDrawdownCurveInput {
  chainId: ChainId;
  scenario: ApiRiskDashboardScenario;
}

export interface GetRiskDashboardDrawdownCurveResponse {
  chainId: string;
  scenario: ApiRiskDashboardScenario;
  asOf: ApiRiskDashboardAsOf | null;
  points: ApiRiskDashboardDrawdownPoint[];
}

export const getRiskDashboardDrawdownCurve = ({
  chainId,
  scenario,
}: GetRiskDashboardDrawdownCurveInput) =>
  fetchRiskDashboard<GetRiskDashboardDrawdownCurveResponse>({
    endpoint: '/risk-dashboard/drawdown-curve',
    chainId,
    params: { scenario },
  });
