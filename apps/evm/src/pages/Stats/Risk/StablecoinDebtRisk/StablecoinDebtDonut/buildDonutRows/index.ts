import { OTHERS_KEY } from '../../../../HistoricalMarketChart/constants';
import { groupTopRows } from '../../../../groupTopRows';
import type { StablecoinDebtRow } from '../../types';

const TOP_COLLATERAL_COUNT = 5;

export type DonutRow = Pick<
  StablecoinDebtRow,
  'marketAddress' | 'label' | 'stablecoinDebtUsdCents' | 'stablecoinDebtDollars'
>;

export interface BuildDonutRowsInput {
  rows: StablecoinDebtRow[];
  othersLabel: string;
}

export const buildDonutRows = ({ rows, othersLabel }: BuildDonutRowsInput): DonutRow[] =>
  groupTopRows<DonutRow>({
    sortedRows: [...rows].sort((a, b) => b.stablecoinDebtDollars - a.stablecoinDebtDollars),
    topCount: TOP_COLLATERAL_COUNT,
    mergeOtherRows: otherRows => ({
      marketAddress: OTHERS_KEY,
      label: othersLabel,
      stablecoinDebtUsdCents: String(
        otherRows.reduce((total, row) => total + Number(row.stablecoinDebtUsdCents), 0),
      ),
      stablecoinDebtDollars: otherRows.reduce((total, row) => total + row.stablecoinDebtDollars, 0),
    }),
  });
