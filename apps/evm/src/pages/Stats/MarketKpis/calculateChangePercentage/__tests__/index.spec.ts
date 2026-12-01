import { calculateChangePercentage } from '..';

describe('calculateChangePercentage', () => {
  it('returns the change from the previous value, in percent', () => {
    expect(calculateChangePercentage({ currentUsdCents: '80', previousUsdCents: '100' })).toBe(-20);
    expect(calculateChangePercentage({ currentUsdCents: '125', previousUsdCents: '100' })).toBe(25);
  });

  it('returns undefined without a previous value', () => {
    expect(calculateChangePercentage({ currentUsdCents: '80' })).toBeUndefined();
  });

  it('returns undefined when the previous value is zero', () => {
    expect(calculateChangePercentage({ currentUsdCents: '80', previousUsdCents: '0' })).toBe(
      undefined,
    );
  });
});
