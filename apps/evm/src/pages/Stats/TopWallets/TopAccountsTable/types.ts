import type { Address } from 'viem';

export interface TopAccountRow {
  address: Address;
  comptrollerAddress?: string;
  supplyUsdCents: string;
  borrowUsdCents: string;
  netEquityUsdCents: string;
  hasDebt: boolean;
  healthFactor?: number;
  largestPositionMarketAddress?: Address;
  marketCount: number;
}
