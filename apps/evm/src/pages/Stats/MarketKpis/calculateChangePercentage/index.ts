import BigNumber from 'bignumber.js';

export interface CalculateChangePercentageInput {
  currentUsdCents: string;
  previousUsdCents?: string;
}

export const calculateChangePercentage = ({
  currentUsdCents,
  previousUsdCents,
}: CalculateChangePercentageInput) => {
  if (previousUsdCents === undefined || new BigNumber(previousUsdCents).isZero()) {
    return undefined;
  }

  return new BigNumber(currentUsdCents)
    .minus(previousUsdCents)
    .div(previousUsdCents)
    .times(100)
    .toNumber();
};
