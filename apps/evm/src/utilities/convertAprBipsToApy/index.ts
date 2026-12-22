import { DAYS_PER_YEAR } from 'constants/time';

import { calculateYearlyPercentageRate } from '../calculateYearlyPercentageRate';

export const MAX_COMPOUNDED_APR_PERCENTAGE = 35.5;

export const convertAprBipsToApy = ({ aprBips }: { aprBips: string }) => {
  const aprPercentage = +aprBips / 100;
  const dailyPercentageRate = aprPercentage / 100 / DAYS_PER_YEAR;

  return calculateYearlyPercentageRate({
    dailyPercentageRate,
    compound: aprPercentage < MAX_COMPOUNDED_APR_PERCENTAGE,
  });
};
