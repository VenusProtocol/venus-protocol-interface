import type BigNumber from 'bignumber.js';

export type SmartDcaAmountError = 'belowMinimum' | 'insufficientBalance';

export interface GetSmartDcaAmountErrorInput {
  amountTokens: BigNumber;
  minAmountTokens: BigNumber;
  balanceTokens?: BigNumber;
}

export const getSmartDcaAmountError = ({
  amountTokens,
  minAmountTokens,
  balanceTokens,
}: GetSmartDcaAmountErrorInput): SmartDcaAmountError | undefined => {
  if (amountTokens.isNaN() || amountTokens.isLessThanOrEqualTo(0)) {
    return undefined;
  }

  if (amountTokens.isLessThan(minAmountTokens)) {
    return 'belowMinimum';
  }

  if (balanceTokens && amountTokens.isGreaterThan(balanceTokens)) {
    return 'insufficientBalance';
  }

  return undefined;
};
