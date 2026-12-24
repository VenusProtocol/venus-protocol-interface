import { OTHERS_KEY } from '../../../HistoricalMarketChart/constants';
import { TOP_ASSET_COUNT } from '../../../constants';
import { groupTopRows } from '../../../groupTopRows';
import type { BreakdownRow } from '../../types';

export interface GroupBreakdownRowsInput {
  rows: BreakdownRow[];
  othersLabel: string;
}

export const groupBreakdownRows = ({ rows, othersLabel }: GroupBreakdownRowsInput) =>
  groupTopRows<BreakdownRow>({
    sortedRows: [...rows].sort((rowA, rowB) => rowB.share - rowA.share),
    topCount: TOP_ASSET_COUNT,
    mergeOtherRows: otherRows => ({
      marketAddress: OTHERS_KEY,
      label: othersLabel,
      attributedDebtUsdCents: String(
        otherRows.reduce((total, row) => total + Number(row.attributedDebtUsdCents), 0),
      ),
      share: otherRows.reduce((total, row) => total + row.share, 0),
    }),
  });
