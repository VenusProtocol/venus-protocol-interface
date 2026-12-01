import type { ChainId } from 'types';
import type { Address } from 'viem';
import { fetchRiskDashboard } from '../fetchRiskDashboard';
import type { ApiRiskDashboardScenario } from '../getRiskDashboardDrawdownCurve';
import type { ApiRiskDashboardAsOf } from '../getRiskDashboardMarketAggregates';

export interface ApiRiskDashboardAffectedWallet {
  address: Address;
  comptrollerAddress: Address;
  collateralUsdCents: string;
  debtUsdCents: string;
  healthFactorMantissa: string;
  healthFactorAtDrawdownMantissa: string;
  criticalDrawdownRatio: number | null;
  badDebtUsdCents: string;
}

export interface GetRiskDashboardAffectedWalletsInput {
  chainId: ChainId;
  scenario: ApiRiskDashboardScenario;
  drawdownRatio: number;
  page: number;
  limit: number;
}

export interface GetRiskDashboardAffectedWalletsResponse {
  chainId: string;
  scenario: ApiRiskDashboardScenario;
  drawdownRatio: number;
  asOf: ApiRiskDashboardAsOf | null;
  page: number;
  limit: number;
  total: number;
  wallets: ApiRiskDashboardAffectedWallet[];
}

export const getRiskDashboardAffectedWallets = ({
  chainId,
  scenario,
  drawdownRatio,
  page,
  limit,
}: GetRiskDashboardAffectedWalletsInput) =>
  fetchRiskDashboard<GetRiskDashboardAffectedWalletsResponse>({
    endpoint: '/risk-dashboard/affected-wallets',
    chainId,
    params: { scenario, drawdownRatio, page, limit },
  });
