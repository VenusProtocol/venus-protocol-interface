import BigNumber from 'bignumber.js';
import { calculateDailyTokenRate, calculateYearlyPercentageRate } from 'utilities';

export const calculateApyPercentage = (ratePerBlockMantissa: string, blocksPerDay?: number) => {
  const rateMantissa = new BigNumber(ratePerBlockMantissa);
  if (rateMantissa.isZero()) {
    return 0;
  }
  const dailyPercentageRate = calculateDailyTokenRate({
    rateMantissa,
    blocksPerDay,
  });
  return calculateYearlyPercentageRate({ dailyPercentageRate }).toNumber();
};
