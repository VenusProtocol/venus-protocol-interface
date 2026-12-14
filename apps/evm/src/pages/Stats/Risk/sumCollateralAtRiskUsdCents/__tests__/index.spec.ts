import { sumCollateralAtRiskUsdCents } from '..';

describe('sumCollateralAtRiskUsdCents', () => {
  it('adds the eligible collateral to the near-miss collateral', () => {
    expect(
      sumCollateralAtRiskUsdCents({
        eligibleCollateralUsdCents: '9007199254740993',
        nearMissCollateralUsdCents: '300',
      }),
    ).toBe('9007199254741293');
  });

  it.each([null, undefined])(
    'returns the near-miss collateral when the eligible collateral is %s',
    eligibleCollateralUsdCents => {
      expect(
        sumCollateralAtRiskUsdCents({
          eligibleCollateralUsdCents,
          nearMissCollateralUsdCents: '300',
        }),
      ).toBe('300');
    },
  );
});
