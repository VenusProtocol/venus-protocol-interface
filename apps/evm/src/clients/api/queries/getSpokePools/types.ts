import type BigNumber from 'bignumber.js';
import type { ApiRewardDistributor, ApiTokenPrice } from 'types';
import type { Address } from 'viem';

export type ApiSpokeMarketSide = 'liquidity' | 'collateral' | 'inactive';

export interface ApiSpokeMarket {
  address: Address;
  symbol: string | null;
  name: string | null;
  underlyingAddress: Address | null;
  vTokenDecimals: number;
  isListed: boolean;
  side: ApiSpokeMarketSide;
  suppliable: boolean;
  supplyAllowlistEnabled: boolean;
  underlyingPriceMantissa: string;
  exchangeRateMantissa: string;
  totalSupplyMantissa: string;
  totalBorrowsMantissa: string;
  totalReservesMantissa: string;
  badDebtMantissa: string;
  cashMantissa: string;
  totalSupplyUsdCents: string;
  totalBorrowsUsdCents: string;
  supplierCount?: number;
  borrowerCount?: number;
  supplyRatePerBlockMantissa: string;
  borrowRatePerBlockMantissa: string;
  supplyApyDecimal: number;
  borrowApyDecimal: number;
  collateralFactorMantissa: string;
  reserveFactorMantissa: string;
  liquidationThresholdMantissa: string;
  liquidationIncentiveMantissa: string;
  supplyCapsMantissa: string;
  borrowCapsMantissa: string;
  pausedActionsBitmap: number;
  rewardsDistributors?: ApiRewardDistributor[];
}

export type ApiLocalizedText = Record<string, string>;

export interface ApiSpokePoolTag {
  type: string;
  title?: ApiLocalizedText | null;
  content?: ApiLocalizedText | null;
  url?: string | null;
  urlLabel?: ApiLocalizedText | null;
  order?: number | null;
}

export interface ApiSpokePool {
  address: Address;
  chainId: string;
  name: string | null;
  description: string | null;
  category: string | null;
  priceOracleAddress?: Address | null;
  markets: ApiSpokeMarket[];
  tags?: ApiSpokePoolTag[];
}

export interface ApiSpokeTotals {
  poolCount: number;
  totalBorrowsUsdCents: string;
  availableLiquidityUsdCents: string;
}

export interface ApiSpokeToken {
  address: Address;
  tokenPrices?: ApiTokenPrice[];
  restrictedCountries?: string[];
  gatedCountries?: string[];
}

export interface GetSpokePoolsResponse {
  blockNumber: string;
  result?: ApiSpokePool[];
  tokens?: ApiSpokeToken[];
  totals: ApiSpokeTotals;
}

export interface SpokeUserPosition {
  vTokenAddress: Address;
  supplyBalanceMantissa: BigNumber;
  borrowBalanceMantissa: BigNumber;
  isCollateral: boolean;
}
