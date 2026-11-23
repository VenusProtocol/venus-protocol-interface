import { vXvs } from './vTokens';

export const riskDashboardXvsMarket = {
  marketAddress: vXvs.address,
  isSpokeMarket: false,
  underlyingAddress: null,
  vTokenDecimals: 8,
  totalSupplyUsdCents: '1000000',
  totalBorrowsUsdCents: '900000',
  liquidityUsdCents: '100000',
  collateralEnabledUsdCents: '0',
  supplyCapUsdCents: '1250000',
  borrowCapUsdCents: null,
  priceMantissa: '1000000000000000000',
  supplyRatePerBlockMantissa: '0',
  borrowRatePerBlockMantissa: '0',
  collateralFactorMantissa: '0',
  reserveFactorMantissa: '0',
  liquidationThresholdMantissa: '0',
  liquidationIncentiveMantissa: '0',
  topSupplierUsdCents: null,
  topBorrowerUsdCents: null,
  totalDebtAgainstUsdCents: null,
  stablecoinDebtUsdCents: null,
  bnbDebtUsdCents: null,
  otherDebtUsdCents: null,
};

export const riskDashboardSpokeMarket = {
  ...riskDashboardXvsMarket,
  marketAddress: '0xd43e18D5568E544aA98b2EB1f3039f4a24267B7c',
  isSpokeMarket: true,
};
