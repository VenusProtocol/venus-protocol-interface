import type { ChainId } from 'types';
import type { Address } from 'viem';
import { fetchRiskDashboard } from '../fetchRiskDashboard';
import type { RiskDashboardMarketSnapshotKind } from '../getRiskDashboardMarketSnapshots';

export interface ApiRiskDashboardStablecoinRatesAssetPoint {
  marketAddress: Address;
  underlyingAddress: Address;
  supplyUsdCents: string;
  borrowsUsdCents: string;
  supplyShare: number;
  borrowShare: number;
}

export interface ApiRiskDashboardStablecoinRatesSlot {
  blockNumber: string;
  blockTimestamp: string;
  supplyRatePerBlockMantissa: string;
  borrowRatePerBlockMantissa: string;
  supplyApy: number;
  borrowApy: number;
  totalSupplyUsdCents: string;
  totalBorrowsUsdCents: string;
  byAsset: ApiRiskDashboardStablecoinRatesAssetPoint[];
}

export interface GetRiskDashboardStablecoinRatesInput {
  chainId: ChainId;
}

export interface GetRiskDashboardStablecoinRatesResponse {
  chainId: string;
  kind: RiskDashboardMarketSnapshotKind;
  series: ApiRiskDashboardStablecoinRatesSlot[];
}

export const getRiskDashboardStablecoinRates = ({
  chainId,
}: GetRiskDashboardStablecoinRatesInput) =>
  fetchRiskDashboard<GetRiskDashboardStablecoinRatesResponse>({
    endpoint: '/risk-dashboard/stablecoin-rates',
    chainId,
  });
