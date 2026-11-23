import type { TxKind } from '../types';

export const isTxKind = (value: unknown): value is TxKind =>
  value === 'mint' ||
  value === 'redeem' ||
  value === 'borrow' ||
  value === 'repay' ||
  value === 'liquidate';
