import type { SmartDcaPlansSummary } from 'types';

import { convertOptionalRatioToPercentage } from '../convertOptionalRatioToPercentage';
import { convertOptionalUsdMantissaToCents } from '../convertOptionalUsdMantissaToCents';
import type { ApiSmartDcaPlanTotals } from '../types';

export const formatToSmartDcaPlansSummary = (
  totals: ApiSmartDcaPlanTotals,
): SmartDcaPlansSummary => ({
  depositedCents: convertOptionalUsdMantissaToCents(totals.depositedUsdMantissa),
  holdingsCents: convertOptionalUsdMantissaToCents(totals.holdingsUsdMantissa),
  holdingsApyPercentage: convertOptionalRatioToPercentage(totals.holdingsApyRatio),
  holdingsEarnedCents: convertOptionalUsdMantissaToCents(totals.holdingsEarnedUsdMantissa),
  waitingCents: convertOptionalUsdMantissaToCents(totals.waitingUsdMantissa),
  waitingApyPercentage: convertOptionalRatioToPercentage(totals.waitingApyRatio),
  waitingEarnedCents: convertOptionalUsdMantissaToCents(totals.waitingEarnedUsdMantissa),
  earnedCents: convertOptionalUsdMantissaToCents(totals.earnedUsdMantissa),
  pnlCents: convertOptionalUsdMantissaToCents(totals.pnlUsdMantissa),
  pnlPercentage: convertOptionalRatioToPercentage(totals.pnlRatio),
  nextBuyDate: totals.nextBuyTimestamp ? new Date(totals.nextBuyTimestamp * 1000) : undefined,
  nextBuyTotalCents: convertOptionalUsdMantissaToCents(totals.nextBuyTotalUsdMantissa),
});
