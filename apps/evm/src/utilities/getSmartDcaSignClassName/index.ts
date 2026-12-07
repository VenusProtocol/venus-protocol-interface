import BigNumber from 'bignumber.js';

export const getSmartDcaSignClassName = (cents?: BigNumber) => {
  if (!cents || cents.isNaN()) {
    return undefined;
  }

  return cents.integerValue(BigNumber.ROUND_HALF_UP).isLessThan(0) ? 'text-danger' : 'text-success';
};
