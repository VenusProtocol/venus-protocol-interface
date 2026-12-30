import { calculateRatio } from '..';

describe('calculateRatio', () => {
  it('divides the numerator by the denominator', () => {
    expect(calculateRatio('100', '1000')).toBe(0.1);
  });

  it("returns null when the denominator is '0'", () => {
    expect(calculateRatio('0', '0')).toBeNull();
  });

  it('returns null when the numerator is null', () => {
    expect(calculateRatio(null, '1000')).toBeNull();
  });

  it('keeps precision for values above the safe integer limit', () => {
    expect(calculateRatio('9007199254740993', '9007199254740993')).toBe(1);
  });
});
