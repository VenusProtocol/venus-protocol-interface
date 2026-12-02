export interface ChartDatum {
  timestamp: number;
  blockNumber: string;
  [marketAddress: string]: number | string;
}
