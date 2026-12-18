import type { ChainId } from 'types';
import { fetchRiskDashboard } from '../fetchRiskDashboard';

export interface GetLiquidationsSummaryInput {
  chainId: ChainId;
  fromMs?: number;
}

export interface GetLiquidationsSummaryResponse {
  chainId: string;
  count: string;
  debtRepaidUsdCents: string;
  collateralSeizedUsdCents: string;
  bonusUsdCents: string;
  activeLiquidators: string;
  uniqueBorrowers: string;
}

export const getLiquidationsSummary = ({ chainId, fromMs }: GetLiquidationsSummaryInput) =>
  fetchRiskDashboard<GetLiquidationsSummaryResponse>({
    endpoint: '/liquidations/summary',
    chainId,
    params: { fromMs },
  });
