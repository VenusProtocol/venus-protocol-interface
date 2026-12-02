export type TxKind = 'mint' | 'redeem' | 'borrow' | 'repay' | 'liquidate';

export interface ChartDatum {
  day: string;
  mint: number;
  redeem: number;
  borrow: number;
  repay: number;
  liquidate: number;
  total: number;
}
