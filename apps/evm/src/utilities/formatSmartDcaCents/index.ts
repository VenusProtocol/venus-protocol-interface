import BigNumber from 'bignumber.js';

import { PLACEHOLDER_KEY } from 'constants/placeholders';

export interface FormatSmartDcaCentsInput {
  value?: BigNumber;
  sign?: boolean;
}

export const formatSmartDcaCents = ({ value, sign = false }: FormatSmartDcaCentsInput) => {
  if (!value || value.isNaN()) {
    return PLACEHOLDER_KEY;
  }

  const roundedDollars = value.dividedBy(100).decimalPlaces(2, BigNumber.ROUND_HALF_UP);
  const dollars = roundedDollars.absoluteValue().toFormat(2);
  const isNegative = roundedDollars.isLessThan(0);

  if (sign) {
    return `${isNegative ? '−' : '+'}$${dollars}`;
  }

  return `${isNegative ? '−' : ''}$${dollars}`;
};
