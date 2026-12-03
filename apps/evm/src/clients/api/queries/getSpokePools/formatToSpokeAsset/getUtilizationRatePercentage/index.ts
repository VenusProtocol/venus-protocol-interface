import BigNumber from 'bignumber.js';

import type { ApiSpokeMarket } from '../../types';

export const getUtilizationRatePercentage = ({
  cashMantissa,
  totalBorrowsMantissa,
  badDebtMantissa,
  totalReservesMantissa,
}: Pick<
  ApiSpokeMarket,
  'cashMantissa' | 'totalBorrowsMantissa' | 'badDebtMantissa' | 'totalReservesMantissa'
>) => {
  const borrowsAndBadDebtMantissa = new BigNumber(totalBorrowsMantissa).plus(badDebtMantissa);

  if (borrowsAndBadDebtMantissa.isZero()) {
    return 0;
  }

  const suppliedMantissa = new BigNumber(cashMantissa)
    .plus(borrowsAndBadDebtMantissa)
    .minus(totalReservesMantissa);

  if (suppliedMantissa.isLessThanOrEqualTo(0)) {
    return undefined;
  }

  return BigNumber.min(borrowsAndBadDebtMantissa.div(suppliedMantissa), 1)
    .multipliedBy(100)
    .toNumber();
};
