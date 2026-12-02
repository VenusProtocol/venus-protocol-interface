import type { ChainId } from 'types';
import type { Address } from 'viem';
import { fetchRiskDashboard } from '../fetchRiskDashboard';
import type { ApiRiskDashboardAsOf } from '../getRiskDashboardMarketAggregates';

export type ApiRiskDashboardAssetClass = 'bnb' | 'btc' | 'eth' | 'stablecoin';

export interface ApiRiskDashboardCollateralDebtPair {
  collateralMarketAddress: Address;
  debtMarketAddress: Address;
  attributedDebtUsdCents: string;
  attributedDebtNearLiquidationUsdCents: string;
  accountCount: number;
  debtMarketAssetClass: ApiRiskDashboardAssetClass | null;
}

export interface ApiRiskDashboardAttributedDebtMarket {
  marketAddress: Address;
  attributedDebtUsdCents: string;
  // Optional until API #1152 is deployed
  accountCount?: number | null;
}

// Optional until API #1151 is deployed
export interface ApiRiskDashboardAttributedCollateralMarket
  extends ApiRiskDashboardAttributedDebtMarket {
  stablecoinDebtUsdCents?: string;
  stablecoinDebtNearLiquidationUsdCents?: string;
}

export interface GetRiskDashboardCollateralAttributionInput {
  chainId: ChainId;
}

export interface GetRiskDashboardCollateralAttributionResponse {
  chainId: string;
  asOf: ApiRiskDashboardAsOf | null;
  totalAttributedDebtUsdCents: string;
  pairs: ApiRiskDashboardCollateralDebtPair[];
  debtMarkets: ApiRiskDashboardAttributedDebtMarket[];
  collateralMarkets: ApiRiskDashboardAttributedCollateralMarket[];
}

export const getRiskDashboardCollateralAttribution = ({
  chainId,
}: GetRiskDashboardCollateralAttributionInput) =>
  fetchRiskDashboard<GetRiskDashboardCollateralAttributionResponse>({
    endpoint: '/risk-dashboard/collateral-attribution',
    chainId,
  });
