import BigNumber from 'bignumber.js';

export const sumKnown = (values: (BigNumber | undefined)[]) =>
  values.reduce<BigNumber | undefined>(
    (total, value) => (total && value ? total.plus(value) : undefined),
    new BigNumber(0),
  );
