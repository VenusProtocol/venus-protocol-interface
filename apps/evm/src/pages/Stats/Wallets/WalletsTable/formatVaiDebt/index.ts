import { PLACEHOLDER_KEY } from 'constants/placeholders';
import { formatUsdCents } from '../formatUsdCents';

export const formatVaiDebt = (vaiDebtUsdCents?: string) =>
  vaiDebtUsdCents && Number(vaiDebtUsdCents) > 0
    ? formatUsdCents(vaiDebtUsdCents)
    : PLACEHOLDER_KEY;
