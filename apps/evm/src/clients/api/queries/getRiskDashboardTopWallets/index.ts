import type { ChainId } from 'types';
import { fetchRiskDashboard } from '../fetchRiskDashboard';
import type { ApiRiskDashboardAsOf } from '../getRiskDashboardMarketAggregates';

export type RiskDashboardTopWalletsKind = 'suppliers' | 'borrowers';

export interface ApiRiskDashboardTopWalletPosition {
  marketAddress: string;
  supplyUsdCents: string;
  borrowUsdCents: string;
  isCollateral: boolean;
}

export interface ApiRiskDashboardTopWallet {
  address: string;
  // A wallet has one row per pool
  comptrollerAddress?: string;
  totalSupplyUsdCents: string;
  totalBorrowUsdCents: string;
  vaiDebtUsdCents?: string;
  healthFactorMantissa: string;
  positions: ApiRiskDashboardTopWalletPosition[];
}

export interface GetRiskDashboardTopWalletsInput {
  chainId: ChainId;
  kind: RiskDashboardTopWalletsKind;
  limit?: number;
}

export interface GetRiskDashboardTopWalletsResponse {
  chainId: string;
  kind: RiskDashboardTopWalletsKind;
  asOf: ApiRiskDashboardAsOf | null;
  wallets: ApiRiskDashboardTopWallet[];
}

export const getRiskDashboardTopWallets = ({
  chainId,
  kind,
  limit,
}: GetRiskDashboardTopWalletsInput) =>
  fetchRiskDashboard<GetRiskDashboardTopWalletsResponse>({
    endpoint: '/risk-dashboard/top-wallets',
    chainId,
    params: { kind, limit },
  });
