import BigNumber from 'bignumber.js';

import type { SmartDcaBuy, SmartDcaPair } from 'types';
import { convertMantissaToTokens } from 'utilities';

import type { ApiSmartDcaBuy } from '../types';

export interface FormatToSmartDcaBuyInput {
  apiBuy: ApiSmartDcaBuy;
  pair: SmartDcaPair;
}

export const formatToSmartDcaBuy = ({ apiBuy, pair }: FormatToSmartDcaBuyInput): SmartDcaBuy => {
  const date = new Date(apiBuy.timestamp * 1000);

  if (apiBuy.status !== 'done') {
    return { buyIndex: apiBuy.buyIndex, date, status: apiBuy.status };
  }

  return {
    buyIndex: apiBuy.buyIndex,
    date,
    status: apiBuy.status,
    spentTokens: convertMantissaToTokens({
      value: new BigNumber(apiBuy.spentMantissa),
      token: pair.stableToken,
    }),
    feeTokens: convertMantissaToTokens({
      value: new BigNumber(apiBuy.feeMantissa),
      token: pair.stableToken,
    }),
    boughtTokens: convertMantissaToTokens({
      value: new BigNumber(apiBuy.boughtMantissa),
      token: pair.assetToken,
    }),
    priceTokens: apiBuy.priceMantissa
      ? convertMantissaToTokens({
          value: new BigNumber(apiBuy.priceMantissa),
          token: pair.stableToken,
        })
      : undefined,
    txHash: apiBuy.txHash ?? undefined,
  };
};
