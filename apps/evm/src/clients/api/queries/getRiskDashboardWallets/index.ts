import type { ChainId } from 'types';
import { fetchRiskDashboard } from '../fetchRiskDashboard';
import type { ApiRiskDashboardAsOf } from '../getRiskDashboardMarketAggregates';
import type { ApiRiskDashboardTopWalletPosition } from '../getRiskDashboardTopWallets';
import { serializeAddresses } from './serializeAddresses';

export type RiskDashboardWalletsOrderBy =
  | 'supply'
  | 'collateral'
  | 'borrow'
  | 'healthFactor'
  | 'badDebt'
  | 'badDebtDuration';

export type RiskDashboardWalletsRiskStatus =
  | 'no_risk'
  | 'at_risk'
  | 'eligible_for_liquidation'
  | 'bad_debt';

export interface ApiRiskDashboardWallet {
  address: string;
  comptrollerAddress?: string;
  totalSupplyUsdCents: string;
  totalCollateralUsdCents: string;
  totalBorrowUsdCents: string;
  vaiDebtUsdCents?: string;
  vaiDebtMantissa?: string | null;
  emodeGroupId?: string | null;
  liquidityUsdCents?: string | null;
  shortfallUsdCents?: string | null;
  healthFactorMantissa: string;
  badDebtUsdCents: string;
  badDebtStartedAt: string | null;
  badDebtStartedAtIsFloor: boolean;
  positions: ApiRiskDashboardTopWalletPosition[];
}

export interface GetRiskDashboardWalletsInput {
  chainId: ChainId;
  page: number;
  limit: number;
  orderBy: RiskDashboardWalletsOrderBy;
  order: 'asc' | 'desc';
  riskStatus?: RiskDashboardWalletsRiskStatus;
  minPositionUsdCents?: number;
  accountAddresses?: string[];
  marketAddresses?: string[];
  suppliedMarketAddresses?: string[];
  borrowedMarketAddresses?: string[];
}

export interface GetRiskDashboardWalletsResponse {
  chainId: string;
  asOf: ApiRiskDashboardAsOf | null;
  page: number;
  limit: number;
  total: number;
  wallets: ApiRiskDashboardWallet[];
}

export const getRiskDashboardWallets = ({
  chainId,
  page,
  limit,
  orderBy,
  order,
  riskStatus,
  minPositionUsdCents,
  accountAddresses,
  marketAddresses,
  suppliedMarketAddresses,
  borrowedMarketAddresses,
}: GetRiskDashboardWalletsInput) =>
  fetchRiskDashboard<GetRiskDashboardWalletsResponse>({
    endpoint: '/risk-dashboard/wallets',
    chainId,
    params: {
      page,
      limit,
      orderBy,
      order,
      riskStatus,
      minPositionUsdCents,
      accountAddresses: serializeAddresses(accountAddresses),
      marketAddresses: serializeAddresses(marketAddresses),
      suppliedMarketAddresses: serializeAddresses(suppliedMarketAddresses),
      borrowedMarketAddresses: serializeAddresses(borrowedMarketAddresses),
    },
  });
