import type BigNumber from 'bignumber.js';

export const getSmartDcaUsdAmount = (cents?: BigNumber) => cents?.dividedBy(100).toNumber();
