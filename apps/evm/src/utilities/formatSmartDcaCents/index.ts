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

  const dollars = value.absoluteValue().dividedBy(100).toFormat(2, BigNumber.ROUND_HALF_UP);
  const isNegative = value.isLessThan(0);

  if (sign) {
    return `${isNegative ? '−' : '+'}$${dollars}`;
  }

  return `${isNegative ? '−' : ''}$${dollars}`;
};
