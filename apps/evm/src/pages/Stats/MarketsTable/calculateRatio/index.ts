import BigNumber from 'bignumber.js';

export const calculateRatio = (numerator: string | null, denominator: string) => {
  if (numerator === null) {
    return null;
  }
  const denominatorBn = new BigNumber(denominator);
  if (denominatorBn.isZero()) {
    return null;
  }
  return new BigNumber(numerator).dividedBy(denominatorBn).toNumber();
};
