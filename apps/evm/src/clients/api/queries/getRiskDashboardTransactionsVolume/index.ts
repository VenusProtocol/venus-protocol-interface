import type { ChainId } from 'types';
import { fetchRiskDashboard } from '../fetchRiskDashboard';

export interface ApiRiskDashboardTransactionsVolumeMarketBreakdown {
  marketAddress: string;
  mintUsdCents: string;
  redeemUsdCents: string;
  borrowUsdCents: string;
  repayUsdCents: string;
  liquidateUsdCents: string;
  totalUsdCents: string;
}

export interface ApiRiskDashboardTransactionsVolumeDay {
  day: string;
  mintUsdCents: string;
  redeemUsdCents: string;
  borrowUsdCents: string;
  repayUsdCents: string;
  liquidateUsdCents: string;
  totalUsdCents: string;
  byMarket: ApiRiskDashboardTransactionsVolumeMarketBreakdown[];
}

export interface GetRiskDashboardTransactionsVolumeInput {
  chainId: ChainId;
  days?: number;
}

export interface GetRiskDashboardTransactionsVolumeResponse {
  chainId: string;
  days: number;
  totalUsdCents: string;
  series: ApiRiskDashboardTransactionsVolumeDay[];
}

export const getRiskDashboardTransactionsVolume = ({
  chainId,
  days,
}: GetRiskDashboardTransactionsVolumeInput) =>
  fetchRiskDashboard<GetRiskDashboardTransactionsVolumeResponse>({
    endpoint: '/risk-dashboard/transactions-volume',
    chainId,
    params: { days },
  });
