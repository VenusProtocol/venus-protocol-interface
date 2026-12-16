import BigNumber from 'bignumber.js';

import type { SmartDcaPair, Token } from 'types';
import { areAddressesEqual, convertMantissaToTokens } from 'utilities';

import { convertOptionalRatioToPercentage } from '../convertOptionalRatioToPercentage';
import { convertOptionalUsdMantissaToCents } from '../convertOptionalUsdMantissaToCents';
import type { ApiSmartDcaPair } from '../types';

export interface FormatToSmartDcaPairInput {
  apiPair: ApiSmartDcaPair;
  tokens: Token[];
}

export const formatToSmartDcaPair = ({
  apiPair,
  tokens,
}: FormatToSmartDcaPairInput): SmartDcaPair | undefined => {
  const stableToken = tokens.find(token =>
    areAddressesEqual(token.address, apiPair.stableToken.address),
  );
  const assetToken = tokens.find(token =>
    areAddressesEqual(token.address, apiPair.assetToken.address),
  );

  if (!stableToken || !assetToken) {
    return undefined;
  }

  return {
    pairId: apiPair.pairId,
    stableToken,
    assetToken,
    stablePriceCents: convertOptionalUsdMantissaToCents(apiPair.stablePriceUsdMantissa),
    assetPriceCents: convertOptionalUsdMantissaToCents(apiPair.assetPriceUsdMantissa),
    stableApyPercentage: convertOptionalRatioToPercentage(apiPair.stableApyRatio),
    assetApyPercentage: convertOptionalRatioToPercentage(apiPair.assetApyRatio),
    minAmountPerBuyTokens: convertMantissaToTokens({
      value: new BigNumber(apiPair.minAmountPerBuyMantissa),
      token: stableToken,
    }),
    isEnabled: apiPair.isEnabled,
    isPaused: apiPair.isPaused,
    isLocked: apiPair.period !== 'open',
    nextBuyDate: apiPair.nextBuyTimestamp ? new Date(apiPair.nextBuyTimestamp * 1000) : undefined,
    newPlanFirstBuyDate: apiPair.newPlanFirstBuyTimestamp
      ? new Date(apiPair.newPlanFirstBuyTimestamp * 1000)
      : undefined,
    userActivePlanCount: apiPair.userActivePlanCount ?? 0,
  };
};
