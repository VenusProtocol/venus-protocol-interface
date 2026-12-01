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
  supplyCapUsdCents: string;
  borrowCapUsdCents: string;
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
  // Time of the wallet and risk figures, older than asOf when the risk job is late
  riskAsOf?: ApiRiskDashboardAsOf | null;
  markets: ApiRiskDashboardMarket[];
}

interface ApiRiskDashboardMarketWithNullableCaps
  extends Omit<ApiRiskDashboardMarket, 'supplyCapUsdCents' | 'borrowCapUsdCents'> {
  supplyCapUsdCents: string | null;
  borrowCapUsdCents: string | null;
}

interface GetRiskDashboardMarketsApiResponse
  extends Omit<GetRiskDashboardMarketsResponse, 'markets'> {
  markets: ApiRiskDashboardMarketWithNullableCaps[];
}

export const getRiskDashboardMarkets = async ({
  chainId,
}: GetRiskDashboardMarketsInput): Promise<GetRiskDashboardMarketsResponse> => {
  const response = await fetchRiskDashboard<GetRiskDashboardMarketsApiResponse>({
    endpoint: '/risk-dashboard/markets',
    chainId,
  });

  return {
    ...response,
    // The API returns null for a cap of 0, which closes the market
    markets: response.markets.map(market => ({
      ...market,
      supplyCapUsdCents: market.supplyCapUsdCents ?? '0',
      borrowCapUsdCents: market.borrowCapUsdCents ?? '0',
    })),
  };
};
