import type { SmartDcaPair, SmartDcaPlan } from 'types';

import { convertMantissaStringToTokens } from '../convertMantissaStringToTokens';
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

  const totalSpentTokens = convertMantissaStringToTokens(
    apiPlan.totalSpentMantissa,
    pair.stableToken,
  );
  const totalBoughtTokens = convertMantissaStringToTokens(
    apiPlan.totalBoughtAtBuyMantissa,
    pair.assetToken,
  );

  return {
    planId: apiPlan.planId,
    pair,
    status: apiPlan.status,
    isInCurrentRound: apiPlan.isInCurrentRound,
    isBuying: apiPlan.isBuying,
    totalBuys: apiPlan.totalBuys,
    completedBuys: apiPlan.completedBuys,
    buysLeft: apiPlan.buysLeft,
    depositedTokens: convertMantissaStringToTokens(apiPlan.depositedMantissa, pair.stableToken),
    depositedCents: convertOptionalUsdMantissaToCents(apiPlan.depositedUsdMantissa),
    waitingTokens: convertMantissaStringToTokens(apiPlan.waitingMantissa, pair.stableToken),
    waitingCents: convertOptionalUsdMantissaToCents(apiPlan.waitingUsdMantissa),
    nextBuyDate: apiPlan.nextBuyTimestamp ? new Date(apiPlan.nextBuyTimestamp * 1000) : undefined,
    nextBuyTokens: convertMantissaStringToTokens(apiPlan.nextBuyMantissa, pair.stableToken),
    nextBuyCents: convertOptionalUsdMantissaToCents(apiPlan.nextBuyUsdMantissa),
    holdingTokens: convertMantissaStringToTokens(apiPlan.boughtMantissa, pair.assetToken),
    holdingCents: convertOptionalUsdMantissaToCents(apiPlan.boughtUsdMantissa),
    withdrawnTokens: apiPlan.withdrawnMantissa
      ? convertMantissaStringToTokens(apiPlan.withdrawnMantissa, pair.assetToken)
      : undefined,
    avgCostTokens: totalBoughtTokens.isZero()
      ? undefined
      : totalSpentTokens.dividedBy(totalBoughtTokens),
    avgCostCents: convertOptionalUsdMantissaToCents(apiPlan.avgCostUsdMantissa),
    earnedAssetTokens: apiPlan.earned.assetMantissa
      ? convertMantissaStringToTokens(apiPlan.earned.assetMantissa, pair.assetToken)
      : undefined,
    earnedAssetCents: convertOptionalUsdMantissaToCents(apiPlan.earned.assetUsdMantissa),
    earnedStableTokens: convertMantissaStringToTokens(
      apiPlan.earned.stableMantissa,
      pair.stableToken,
    ),
    earnedStableCents: convertOptionalUsdMantissaToCents(apiPlan.earned.stableUsdMantissa),
    earnedCents: convertOptionalUsdMantissaToCents(apiPlan.earned.totalUsdMantissa),
    pnlCents: convertOptionalUsdMantissaToCents(apiPlan.pnlUsdMantissa),
    totalSpentTokens,
    totalBoughtTokens,
    lastBuyDate: apiPlan.lastBuyTimestamp ? new Date(apiPlan.lastBuyTimestamp * 1000) : undefined,
    buys: apiBuys.map(apiBuy => formatToSmartDcaBuy({ apiBuy, pair })),
  };
};
