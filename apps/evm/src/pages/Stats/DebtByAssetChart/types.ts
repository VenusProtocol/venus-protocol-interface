export type DebtByAssetSide = 'borrowed' | 'collateral';

export interface DebtByAssetDatum {
  marketAddress: string;
  label: string;
  attributedDebtUsdCents: string;
  attributedDebtDollars: number;
}
