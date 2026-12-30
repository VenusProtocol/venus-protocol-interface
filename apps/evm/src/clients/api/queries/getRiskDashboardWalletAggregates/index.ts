import type { ChainId } from 'types';
import { fetchRiskDashboard } from '../fetchRiskDashboard';
import type { ApiRiskDashboardAsOf } from '../getRiskDashboardMarketAggregates';

export interface GetRiskDashboardWalletAggregatesInput {
  chainId: ChainId;
}

export interface GetRiskDashboardWalletAggregatesResponse {
  chainId: string;
  asOf: ApiRiskDashboardAsOf;
  totalSuppliers: string;
  suppliersWithPositionAboveMinUsdValue: string;
  totalBorrowers: string;
  borrowersWithPositionAboveMinUsdValue: string;
  walletsAtRisk: string;
  walletsEligibleForLiquidation: string;
  valueEligibleForLiquidationUsdCents: string;
  totalCollateralAtRiskUsdCents: string;
  totalBadDebtUsdCents: string;
  walletsWithBadDebt: string;
}

export const getRiskDashboardWalletAggregates = ({
  chainId,
}: GetRiskDashboardWalletAggregatesInput) =>
  fetchRiskDashboard<GetRiskDashboardWalletAggregatesResponse>({
    endpoint: '/risk-dashboard/wallet-aggregates',
    chainId,
  });
