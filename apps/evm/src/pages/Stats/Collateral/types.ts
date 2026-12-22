export interface BreakdownEntry {
  marketAddress: string;
  attributedDebtUsdCents: string;
}

export interface BreakdownRow extends BreakdownEntry {
  label: string;
  share: number;
}
