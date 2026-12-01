import BigNumber from 'bignumber.js';

export interface CalculateNearLiquidationShareInput {
  stablecoinDebtUsdCents: string;
  stablecoinDebtNearLiquidationUsdCents: string;
}

export const calculateNearLiquidationShare = ({
  stablecoinDebtUsdCents,
  stablecoinDebtNearLiquidationUsdCents,
}: CalculateNearLiquidationShareInput) => {
  const stablecoinDebt = new BigNumber(stablecoinDebtUsdCents);

  if (!stablecoinDebt.isGreaterThan(0)) {
    return undefined;
  }

  return new BigNumber(stablecoinDebtNearLiquidationUsdCents).dividedBy(stablecoinDebt).toNumber();
};
