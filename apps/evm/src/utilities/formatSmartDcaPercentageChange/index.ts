import BigNumber from 'bignumber.js';

export const formatSmartDcaPercentageChange = (percentage: BigNumber) => {
  const rounded = percentage.decimalPlaces(2, BigNumber.ROUND_HALF_UP);

  return `${rounded.isLessThan(0) ? '−' : '+'}${rounded.absoluteValue().toFormat(2)}%`;
};
