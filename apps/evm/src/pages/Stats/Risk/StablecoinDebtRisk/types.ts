export interface StablecoinDebtRow {
  marketAddress: string;
  label: string;
  stablecoinDebtUsdCents: string;
  stablecoinDebtDollars: number;
  nearLiquidationUsdCents: string;
  nearLiquidationShare: number;
  withinTenPercentDropUsdCents: string | null;
}
