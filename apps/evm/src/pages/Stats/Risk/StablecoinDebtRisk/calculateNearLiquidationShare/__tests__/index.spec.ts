import { calculateNearLiquidationShare } from '..';

describe('calculateNearLiquidationShare', () => {
  it('returns the share of stablecoin debt near liquidation', () => {
    expect(
      calculateNearLiquidationShare({
        stablecoinDebtUsdCents: '1000',
        stablecoinDebtNearLiquidationUsdCents: '100',
      }),
    ).toBe(0.1);
  });

  it('returns undefined when the collateral has no stablecoin debt', () => {
    expect(
      calculateNearLiquidationShare({
        stablecoinDebtUsdCents: '0',
        stablecoinDebtNearLiquidationUsdCents: '0',
      }),
    ).toBeUndefined();
  });

  it('keeps precision for values above the safe integer limit', () => {
    expect(
      calculateNearLiquidationShare({
        stablecoinDebtUsdCents: '9007199254740993',
        stablecoinDebtNearLiquidationUsdCents: '9007199254740993',
      }),
    ).toBe(1);
  });
});
