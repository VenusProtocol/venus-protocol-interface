import type { ChainId } from 'types';
import type { Address } from 'viem';
import { fetchRiskDashboard } from '../fetchRiskDashboard';
import type { ApiRiskDashboardAsOf } from '../getRiskDashboardMarketAggregates';

export interface ApiRiskDashboardMarket {
  marketAddress: Address;
  isSpokeMarket: boolean;
  underlyingAddress: Address | null;
  vTokenDecimals: number;
  totalSupplyUsdCents: string;
  totalBorrowsUsdCents: string;
  liquidityUsdCents: string;
  collateralEnabledUsdCents: string;
  supplyCapUsdCents: string | null;
  borrowCapUsdCents: string | null;
  priceMantissa: string;
  supplyRatePerBlockMantissa: string;
  borrowRatePerBlockMantissa: string;
  collateralFactorMantissa: string;
  reserveFactorMantissa: string;
  liquidationThresholdMantissa: string;
  liquidationIncentiveMantissa: string;
  topSupplierUsdCents: string | null;
  topBorrowerUsdCents: string | null;
  totalDebtAgainstUsdCents: string | null;
  stablecoinDebtUsdCents: string | null;
  bnbDebtUsdCents: string | null;
  otherDebtUsdCents: string | null;
}

export interface GetRiskDashboardMarketsInput {
  chainId: ChainId;
}

export interface GetRiskDashboardMarketsResponse {
  chainId: string;
  asOf: ApiRiskDashboardAsOf | null;
  markets: ApiRiskDashboardMarket[];
}

export const getRiskDashboardMarkets = ({ chainId }: GetRiskDashboardMarketsInput) =>
  fetchRiskDashboard<GetRiskDashboardMarketsResponse>({
    endpoint: '/risk-dashboard/markets',
    chainId,
  });
