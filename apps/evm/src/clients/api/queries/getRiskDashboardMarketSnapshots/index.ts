import type { ChainId } from 'types';
import { fetchRiskDashboard } from '../fetchRiskDashboard';

export type RiskDashboardMarketSnapshotKind = 'day' | 'week' | 'month' | 'year';

export interface ApiRiskDashboardMarketSnapshotPoint {
  marketAddress: string;
  supplyUsdCents: string;
  borrowsUsdCents: string;
  liquidityUsdCents: string;
  isLiquidityHubShareMarket: boolean;
}

export interface ApiRiskDashboardMarketSnapshotSlot {
  blockNumber: string;
  blockTimestamp: string;
  totalSupplyUsdCents: string;
  totalBorrowsUsdCents: string;
  totalLiquidityUsdCents: string;
  byMarket: ApiRiskDashboardMarketSnapshotPoint[];
}

export interface GetRiskDashboardMarketSnapshotsInput {
  chainId: ChainId;
  kind: RiskDashboardMarketSnapshotKind;
}

export interface GetRiskDashboardMarketSnapshotsResponse {
  chainId: string;
  kind: RiskDashboardMarketSnapshotKind;
  series: ApiRiskDashboardMarketSnapshotSlot[];
}

export const getRiskDashboardMarketSnapshots = ({
  chainId,
  kind,
}: GetRiskDashboardMarketSnapshotsInput) =>
  fetchRiskDashboard<GetRiskDashboardMarketSnapshotsResponse>({
    endpoint: '/risk-dashboard/market-snapshots',
    chainId,
    params: { kind },
  });
