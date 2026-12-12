import BigNumber from 'bignumber.js';

import { COMPOUND_DECIMALS } from 'constants/compoundMantissa';
import { DAYS_PER_YEAR } from 'constants/time';

import { calculateYearlyPercentageRate } from '../calculateYearlyPercentageRate';

// Prime rewards are paid out separately and are never reinvested, so compounding them overstates what a user earns,
// by about half the APR. Below this APR (35.5%) the compounded figure overstates by less than 20% and is kept. From
// it on, the APR is returned as is, so a very high Prime rate is not inflated many times over.
export const MAX_COMPOUNDED_APR_BIPS = 3550;

export const convertAprBipsToApy = ({ aprBips }: { aprBips: string }) => {
  if (+aprBips >= MAX_COMPOUNDED_APR_BIPS) {
    return new BigNumber(aprBips).div(100).dp(COMPOUND_DECIMALS);
  }

  // Convert bips to daily rate
  const dailyPercentageRate = +aprBips / 10000 / DAYS_PER_YEAR;
  // Convert daily rate to APY

  return calculateYearlyPercentageRate({ dailyPercentageRate });
};
