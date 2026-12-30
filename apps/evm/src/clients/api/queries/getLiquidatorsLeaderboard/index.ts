import type { ChainId } from 'types';
import { type Address, getAddress } from 'viem';
import { fetchRiskDashboard } from '../fetchRiskDashboard';
import { prefixHex } from '../prefixHex';

export interface GetLiquidatorsLeaderboardInput {
  chainId: ChainId;
  limit: number;
  fromMs?: number;
}

export interface ApiLiquidatorLeaderboardRow {
  liquidatorAddress: string;
  liquidationCount: string;
  debtRepaidUsdCents: string;
  collateralSeizedUsdCents: string;
  bonusUsdCents: string;
  uniqueBorrowers?: string;
  firstLiquidationAt?: string | null;
  lastLiquidationAt?: string | null;
}

export interface GetLiquidatorsLeaderboardResponse {
  chainId: string;
  page: number;
  limit: number;
  leaderboard: ApiLiquidatorLeaderboardRow[];
}

export interface LiquidatorLeaderboardRow extends ApiLiquidatorLeaderboardRow {
  liquidatorAddress: Address;
}

export const getLiquidatorsLeaderboard = async ({
  chainId,
  limit,
  fromMs,
}: GetLiquidatorsLeaderboardInput): Promise<LiquidatorLeaderboardRow[]> => {
  const payload = await fetchRiskDashboard<GetLiquidatorsLeaderboardResponse>({
    endpoint: '/liquidators/leaderboard',
    chainId,
    params: { limit, fromMs },
  });

  return payload.leaderboard.map(row => ({
    ...row,
    liquidatorAddress: getAddress(prefixHex(row.liquidatorAddress)),
  }));
};
