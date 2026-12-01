import type { Token } from 'types';
import { calculateRatio } from '../../calculateRatio';
import { formatMarketLabel } from '../../formatMarketLabel';
import type { BreakdownEntry, BreakdownRow } from '../types';

export interface BuildBreakdownRowsInput {
  entries: BreakdownEntry[];
  totalUsdCents: string;
  getTokenByMarketAddress: (marketAddress: string) => Token | undefined;
}

export const buildBreakdownRows = ({
  entries,
  totalUsdCents,
  getTokenByMarketAddress,
}: BuildBreakdownRowsInput): BreakdownRow[] =>
  entries.map(entry => ({
    ...entry,
    label: formatMarketLabel({
      marketAddress: entry.marketAddress,
      token: getTokenByMarketAddress(entry.marketAddress),
    }),
    share: calculateRatio(entry.attributedDebtUsdCents, totalUsdCents) ?? 0,
  }));
