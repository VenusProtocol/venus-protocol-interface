import type { Address } from 'viem';

export interface TopAccountRow {
  address: Address;
  supplyUsdCents: string;
  borrowUsdCents: string;
  netEquityUsdCents: string;
  healthFactor?: number;
  largestPositionMarketAddress?: Address;
  marketCount: number;
}
