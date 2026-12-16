import BigNumber from 'bignumber.js';

import { ONE_THOUSAND } from 'constants/numbers';
import { PLACEHOLDER_KEY } from 'constants/placeholders';
import shortenValueWithSuffix from 'utilities/shortenValueWithSuffix';

const MIN_DOLLARS = 0.01;

export interface FormatSmartDcaCentsInput {
  value?: BigNumber;
  sign?: boolean;
  shorten?: boolean;
  shortenFrom?: number;
}

export const formatSmartDcaCents = ({
  value,
  sign = false,
  shorten = false,
  shortenFrom = ONE_THOUSAND,
}: FormatSmartDcaCentsInput) => {
  if (!value || value.isNaN()) {
    return PLACEHOLDER_KEY;
  }

  const rawDollars = value.dividedBy(100);

  if (!rawDollars.isZero() && rawDollars.absoluteValue().isLessThan(MIN_DOLLARS)) {
    return `< $${MIN_DOLLARS}`;
  }

  const roundedDollars = rawDollars.decimalPlaces(2, BigNumber.ROUND_HALF_UP);
  const absoluteDollars = roundedDollars.absoluteValue();
  const dollars =
    shorten && absoluteDollars.isGreaterThanOrEqualTo(shortenFrom)
      ? shortenValueWithSuffix({ value: absoluteDollars, maxDecimalPlaces: 2 })
      : absoluteDollars.toFormat(2);
  const isNegative = rawDollars.isLessThan(0);

  if (sign) {
    return `${isNegative ? '−' : '+'}$${dollars}`;
  }

  return `${isNegative ? '−' : ''}$${dollars}`;
};
