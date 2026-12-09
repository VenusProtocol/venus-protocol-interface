import type BigNumber from 'bignumber.js';

export const getSmartDcaSignClassName = (cents?: BigNumber) => {
  if (!cents || cents.isNaN()) {
    return undefined;
  }

  return cents.isLessThan(0) ? 'text-danger' : 'text-success';
};
