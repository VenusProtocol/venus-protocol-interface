export interface MarketMeta {
  symbol: string;
  iconSrc?: string;
}

export interface ChartDatum {
  address: string;
  shortAddress: string;
  supplyTotal: number;
  borrowTotal: number;
  [seriesKey: string]: number | string;
}
