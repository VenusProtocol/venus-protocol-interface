import BigNumber from 'bignumber.js';

import type { SmartDcaPair, SmartDcaPlan } from 'types';
import { convertMantissaToTokens } from 'utilities';

import { convertOptionalUsdMantissaToCents } from '../convertOptionalUsdMantissaToCents';
import { formatToSmartDcaBuy } from '../formatToSmartDcaBuy';
import type { ApiSmartDcaBuy, ApiSmartDcaPlan } from '../types';

export interface FormatToSmartDcaPlanInput {
  apiPlan: ApiSmartDcaPlan;
  apiBuys?: ApiSmartDcaBuy[];
  pairs: SmartDcaPair[];
}

export const formatToSmartDcaPlan = ({
  apiPlan,
  apiBuys = [],
  pairs,
}: FormatToSmartDcaPlanInput): SmartDcaPlan | undefined => {
  const pair = pairs.find(item => item.pairId === apiPlan.pairId);

  if (!pair) {
    return undefined;
  }

  const toStableTokens = (mantissa: string) =>
    convertMantissaToTokens({ value: new BigNumber(mantissa), token: pair.stableToken });
  const toAssetTokens = (mantissa: string) =>
    convertMantissaToTokens({ value: new BigNumber(mantissa), token: pair.assetToken });

  const totalSpentTokens = toStableTokens(apiPlan.totalSpentMantissa);
  const totalBoughtTokens = toAssetTokens(apiPlan.totalBoughtAtBuyMantissa);

  return {
    planId: apiPlan.planId,
    pair,
    status: apiPlan.status,
    isInCurrentRound: apiPlan.isInCurrentRound,
    isBuying: apiPlan.isBuying,
    totalBuys: apiPlan.totalBuys,
    completedBuys: apiPlan.completedBuys,
    buysLeft: apiPlan.buysLeft,
    depositedTokens: toStableTokens(apiPlan.depositedMantissa),
    depositedCents: convertOptionalUsdMantissaToCents(apiPlan.depositedUsdMantissa),
    waitingTokens: toStableTokens(apiPlan.waitingMantissa),
    waitingCents: convertOptionalUsdMantissaToCents(apiPlan.waitingUsdMantissa),
    nextBuyDate: apiPlan.nextBuyTimestamp ? new Date(apiPlan.nextBuyTimestamp * 1000) : undefined,
    nextBuyTokens: toStableTokens(apiPlan.nextBuyMantissa),
    nextBuyCents: convertOptionalUsdMantissaToCents(apiPlan.nextBuyUsdMantissa),
    holdingTokens: toAssetTokens(apiPlan.boughtMantissa),
    holdingCents: convertOptionalUsdMantissaToCents(apiPlan.boughtUsdMantissa),
    withdrawnTokens: apiPlan.withdrawnMantissa
      ? toAssetTokens(apiPlan.withdrawnMantissa)
      : undefined,
    avgCostTokens: totalBoughtTokens.isZero()
      ? undefined
      : totalSpentTokens.dividedBy(totalBoughtTokens),
    avgCostCents: convertOptionalUsdMantissaToCents(apiPlan.avgCostUsdMantissa),
    earnedAssetTokens: apiPlan.earned.assetMantissa
      ? toAssetTokens(apiPlan.earned.assetMantissa)
      : undefined,
    earnedAssetCents: convertOptionalUsdMantissaToCents(apiPlan.earned.assetUsdMantissa),
    earnedStableTokens: toStableTokens(apiPlan.earned.stableMantissa),
    earnedStableCents: convertOptionalUsdMantissaToCents(apiPlan.earned.stableUsdMantissa),
    earnedCents: convertOptionalUsdMantissaToCents(apiPlan.earned.totalUsdMantissa),
    pnlCents: convertOptionalUsdMantissaToCents(apiPlan.pnlUsdMantissa),
    totalSpentTokens,
    totalBoughtTokens,
    lastBuyDate: apiPlan.lastBuyTimestamp ? new Date(apiPlan.lastBuyTimestamp * 1000) : undefined,
    buys: apiBuys.map(apiBuy => formatToSmartDcaBuy({ apiBuy, pair })),
  };
};
