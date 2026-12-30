import BigNumber from 'bignumber.js';
import type { Token, TxAmount } from 'types';
import {
  convertDollarsToCents,
  convertMantissaToTokens,
  convertPriceMantissaToDollars,
} from 'utilities';

export const formatSmartDcaTxAmount = ({
  token,
  amountMantissa,
  priceMantissa,
}: {
  token: Token;
  amountMantissa?: string | null;
  priceMantissa?: string | null;
}): TxAmount | undefined => {
  if (!amountMantissa) {
    return undefined;
  }

  const amountTokens = convertMantissaToTokens({ value: new BigNumber(amountMantissa), token });
  const priceCents = priceMantissa
    ? convertDollarsToCents(
        convertPriceMantissaToDollars({ priceMantissa, decimals: token.decimals }),
      )
    : undefined;

  return {
    token,
    amountTokens,
    amountCents: priceCents ? amountTokens.multipliedBy(priceCents).toNumber() : Number.NaN,
  };
};
