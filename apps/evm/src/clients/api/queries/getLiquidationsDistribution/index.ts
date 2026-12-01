import type { ChainId } from 'types';
import { type Address, getAddress } from 'viem';
import { fetchRiskDashboard } from '../fetchRiskDashboard';
import { prefixHex } from '../prefixHex';

export type LiquidationsDistributionAxis = 'collateral' | 'debt';

export interface GetLiquidationsDistributionInput {
  chainId: ChainId;
  by: LiquidationsDistributionAxis;
  fromMs?: number;
}

export interface ApiLiquidationsDistributionRow {
  marketAddress: string;
  count: string;
  valueUsdCents: string;
}

export interface GetLiquidationsDistributionResponse {
  chainId: string;
  by: LiquidationsDistributionAxis;
  distribution: ApiLiquidationsDistributionRow[];
}

export interface LiquidationsDistributionRow extends ApiLiquidationsDistributionRow {
  marketAddress: Address;
}

export interface GetLiquidationsDistributionOutput {
  by: LiquidationsDistributionAxis;
  rows: LiquidationsDistributionRow[];
}

export const getLiquidationsDistribution = async ({
  chainId,
  by,
  fromMs,
}: GetLiquidationsDistributionInput): Promise<GetLiquidationsDistributionOutput> => {
  const payload = await fetchRiskDashboard<GetLiquidationsDistributionResponse>({
    endpoint: '/liquidations/distribution',
    chainId,
    params: { by, fromMs },
  });

  return {
    by: payload.by,
    rows: payload.distribution.map(row => ({
      ...row,
      marketAddress: getAddress(prefixHex(row.marketAddress)),
    })),
  };
};
