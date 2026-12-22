import { OTHERS_KEY } from '../../../HistoricalMarketChart/constants';
import { TOP_ASSET_COUNT } from '../../../constants';
import type { BreakdownRow } from '../../types';

export interface GroupBreakdownRowsInput {
  rows: BreakdownRow[];
  othersLabel: string;
}

export const groupBreakdownRows = ({ rows, othersLabel }: GroupBreakdownRowsInput) => {
  const sortedRows = [...rows].sort((rowA, rowB) => rowB.share - rowA.share);
  const otherRows = sortedRows.slice(TOP_ASSET_COUNT);

  if (otherRows.length === 0) {
    return sortedRows;
  }

  const othersRow: BreakdownRow = {
    marketAddress: OTHERS_KEY,
    label: othersLabel,
    attributedDebtUsdCents: String(
      otherRows.reduce((total, row) => total + Number(row.attributedDebtUsdCents), 0),
    ),
    share: otherRows.reduce((total, row) => total + row.share, 0),
  };

  return [...sortedRows.slice(0, TOP_ASSET_COUNT), othersRow];
};
