import type { ChainId } from 'types';
import type { Address } from 'viem';
import { fetchRiskDashboard } from '../fetchRiskDashboard';
import type { ApiRiskDashboardScenario } from '../getRiskDashboardDrawdownCurve';
import type { ApiRiskDashboardAsOf } from '../getRiskDashboardMarketAggregates';

export type ApiRiskDashboardAffectedWalletBucket = 'eligible' | 'near_miss';

export type ApiRiskDashboardPositionKind = 'same_asset' | 'correlated' | 'uncorrelated';

export interface ApiRiskDashboardAffectedWallet {
  address: Address;
  comptrollerAddress?: Address;
  bucket?: ApiRiskDashboardAffectedWalletBucket;
  collateralUsdCents: string;
  debtUsdCents: string;
  healthFactorMantissa: string;
  healthFactorAtDrawdownMantissa: string;
  criticalDrawdownRatio: number | null;
  badDebtUsdCents: string;
  positionKind?: ApiRiskDashboardPositionKind | null;
  badDebtAboveSupplyUsdCents?: string | null;
  isEligibleAboveOneDollar?: boolean | null;
}

export interface GetRiskDashboardAffectedWalletsInput {
  chainId: ChainId;
  scenario: ApiRiskDashboardScenario;
  drawdownRatio: number;
  includeNearMiss: boolean;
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
  includeNearMiss,
  page,
  limit,
}: GetRiskDashboardAffectedWalletsInput) =>
  fetchRiskDashboard<GetRiskDashboardAffectedWalletsResponse>({
    endpoint: '/risk-dashboard/affected-wallets',
    chainId,
    params: { scenario, drawdownRatio, includeNearMiss: includeNearMiss || undefined, page, limit },
  });
