import { calculateRatio } from '../../calculateRatio';
import type { BreakdownEntry, BreakdownRow } from '../types';

export interface BuildBreakdownRowsInput {
  entries: BreakdownEntry[];
  totalUsdCents: string;
  getMarketLabel: (marketAddress: string) => string;
}

export const buildBreakdownRows = ({
  entries,
  totalUsdCents,
  getMarketLabel,
}: BuildBreakdownRowsInput): BreakdownRow[] =>
  entries.map(entry => ({
    ...entry,
    label: getMarketLabel(entry.marketAddress),
    share: calculateRatio(entry.attributedDebtUsdCents, totalUsdCents) ?? 0,
  }));
