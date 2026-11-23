export interface MarketMeta {
  symbol: string;
}

export interface ChartDatum {
  timestamp: number;
  blockNumber: string;
  total: number;
  [marketAddressOrOthers: string]: number | string;
}
