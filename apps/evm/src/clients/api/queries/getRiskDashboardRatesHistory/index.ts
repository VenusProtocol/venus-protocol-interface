import type { ChainId } from 'types';
import type { Address } from 'viem';
import { fetchRiskDashboard } from '../fetchRiskDashboard';
import type { RiskDashboardMarketSnapshotKind } from '../getRiskDashboardMarketSnapshots';

export interface ApiRiskDashboardRatesHistoryMarketPoint {
  marketAddress: Address;
  underlyingAddress: Address | null;
  supplyRatePerBlockMantissa: string;
  borrowRatePerBlockMantissa: string;
  supplyApy: number;
  borrowApy: number;
  supplyUsdCents: string;
  borrowsUsdCents: string;
}

export interface ApiRiskDashboardRatesHistorySlot {
  blockNumber: string;
  blockTimestamp: string;
  byMarket: ApiRiskDashboardRatesHistoryMarketPoint[];
}

export interface GetRiskDashboardRatesHistoryInput {
  chainId: ChainId;
  topTokens?: boolean;
}

export interface GetRiskDashboardRatesHistoryResponse {
  chainId: string;
  kind: RiskDashboardMarketSnapshotKind;
  series: ApiRiskDashboardRatesHistorySlot[];
}

export const getRiskDashboardRatesHistory = ({
  chainId,
  topTokens,
}: GetRiskDashboardRatesHistoryInput) =>
  fetchRiskDashboard<GetRiskDashboardRatesHistoryResponse>({
    endpoint: '/risk-dashboard/rates-history',
    chainId,
    params: topTokens ? { topTokens: true } : undefined,
  });
