import type { ChainId } from 'types';
import type { Address } from 'viem';
import { fetchRiskDashboard } from '../fetchRiskDashboard';
import type { ApiRiskDashboardScenario } from '../getRiskDashboardDrawdownCurve';

export interface ApiLiquidityHubStressPoint {
  drawdownRatio: number;
  stressedEligibleDebtUsdCents: string;
  stressedBadDebtUsdCents: string;
}

export interface ApiLiquidityHubStressResource {
  yieldGroupAddress: Address;
  resourceAddress: Address;
  points: ApiLiquidityHubStressPoint[] | null;
}

export interface GetLiquidityHubStressInput {
  chainId: ChainId;
  hubAddress: Address;
  scenario: ApiRiskDashboardScenario;
}

export interface GetLiquidityHubStressResponse {
  chainId: string;
  scenario: ApiRiskDashboardScenario;
  blockNumber: string;
  blockTimestamp: number;
  riskAsOf: { blockNumber: string; blockTimestamp: number } | null;
  resources: ApiLiquidityHubStressResource[];
}

export const getLiquidityHubStress = ({
  chainId,
  hubAddress,
  scenario,
}: GetLiquidityHubStressInput) =>
  fetchRiskDashboard<GetLiquidityHubStressResponse>({
    endpoint: `/liquidity-hub/hubs/${hubAddress}/stress`,
    chainId,
    params: { scenario },
  });
