import type { ChainId } from 'types';
import { fetchRiskDashboard } from '../fetchRiskDashboard';

export interface ApiRiskDashboardAsOf {
  blockNumber: string;
  blockTimestamp: string;
}

export interface GetRiskDashboardMarketAggregatesInput {
  chainId: ChainId;
}

export interface GetRiskDashboardMarketAggregatesResponse {
  chainId: string;
  asOf: ApiRiskDashboardAsOf;
  totalSupplyUsdCents: string;
  totalBorrowsUsdCents: string;
  liquidityUsdCents: string;
  utilization: number;
}

export const getRiskDashboardMarketAggregates = ({
  chainId,
}: GetRiskDashboardMarketAggregatesInput) =>
  fetchRiskDashboard<GetRiskDashboardMarketAggregatesResponse>({
    endpoint: '/risk-dashboard/market-aggregates',
    chainId,
  });
