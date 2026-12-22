import { theme } from '@venusprotocol/ui';
import type { TxKind } from './types';

// t('statsPage.transactionsVolume.legend.mint')
// t('statsPage.transactionsVolume.legend.redeem')
// t('statsPage.transactionsVolume.legend.borrow')
// t('statsPage.transactionsVolume.legend.repay')
// t('statsPage.transactionsVolume.legend.liquidate')
export const KIND_TRANSLATION_KEY: Record<TxKind, string> = {
  mint: 'statsPage.transactionsVolume.legend.mint',
  redeem: 'statsPage.transactionsVolume.legend.redeem',
  borrow: 'statsPage.transactionsVolume.legend.borrow',
  repay: 'statsPage.transactionsVolume.legend.repay',
  liquidate: 'statsPage.transactionsVolume.legend.liquidate',
};

export const KIND_COLOR: Record<TxKind, string> = {
  mint: theme.colors.green,
  redeem: theme.colors.red,
  borrow: theme.colors.blue,
  repay: theme.colors.yellow,
  liquidate: theme.colors.orange,
};

export const KINDS: TxKind[] = ['mint', 'redeem', 'borrow', 'repay', 'liquidate'];
