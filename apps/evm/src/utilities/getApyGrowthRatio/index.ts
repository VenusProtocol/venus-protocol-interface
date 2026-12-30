import BigNumber from 'bignumber.js';

const DAYS_PER_YEAR = 365;

export const getApyGrowthRatio = (apyPercentage: BigNumber, days: number) =>
  new BigNumber((1 + apyPercentage.dividedBy(100).toNumber()) ** (days / DAYS_PER_YEAR) - 1);
