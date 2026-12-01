import type { GetRiskDashboardCollateralAttributionResponse } from 'clients/api';

export const BTCB_MARKET_ADDRESS = '0x882C173bC7Ff3b7786CA16dfeD3DFFfb9Ee7847B';
export const BNB_MARKET_ADDRESS = '0xA07c5b74C9B40447a954e1466938b865b6BBea36';
export const USDT_MARKET_ADDRESS = '0xfD5840Cd36d94D7229439859C0112a4185BC0255';
export const VAI_CONTROLLER_ADDRESS = '0x004065D34C6b18cE4370ced1CeBDE94865DbFAFE';

export const fakeAttribution: GetRiskDashboardCollateralAttributionResponse = {
  chainId: '56',
  asOf: { blockNumber: '136574548', blockTimestamp: '2026-11-30T07:30:00.000Z' },
  totalAttributedDebtUsdCents: '10000',
  pairs: [
    {
      collateralMarketAddress: BTCB_MARKET_ADDRESS,
      debtMarketAddress: USDT_MARKET_ADDRESS,
      attributedDebtUsdCents: '6000',
      attributedDebtNearLiquidationUsdCents: '0',
      accountCount: 300,
      debtMarketAssetClass: 'stablecoin',
    },
    {
      collateralMarketAddress: BNB_MARKET_ADDRESS,
      debtMarketAddress: USDT_MARKET_ADDRESS,
      attributedDebtUsdCents: '3000',
      attributedDebtNearLiquidationUsdCents: '0',
      accountCount: 200,
      debtMarketAssetClass: 'stablecoin',
    },
    {
      collateralMarketAddress: BTCB_MARKET_ADDRESS,
      debtMarketAddress: VAI_CONTROLLER_ADDRESS,
      attributedDebtUsdCents: '1000',
      attributedDebtNearLiquidationUsdCents: '0',
      accountCount: 50,
      debtMarketAssetClass: 'stablecoin',
    },
  ],
  debtMarkets: [
    { marketAddress: USDT_MARKET_ADDRESS, attributedDebtUsdCents: '9000', accountCount: 450 },
    { marketAddress: VAI_CONTROLLER_ADDRESS, attributedDebtUsdCents: '1000', accountCount: null },
  ],
  collateralMarkets: [
    { marketAddress: BTCB_MARKET_ADDRESS, attributedDebtUsdCents: '7000', accountCount: 320 },
    { marketAddress: BNB_MARKET_ADDRESS, attributedDebtUsdCents: '3000' },
  ],
};
