export type SupplyBorrowsView = 'total' | 'byAsset';

export interface ChartDatum {
  timestamp: number;
  blockNumber: string;
  total: number;
  [marketAddressOrOthers: string]: number | string;
}

export interface BreakdownDatum {
  marketAddress: string;
  label: string;
  valueDollars: number;
  color: string;
}
