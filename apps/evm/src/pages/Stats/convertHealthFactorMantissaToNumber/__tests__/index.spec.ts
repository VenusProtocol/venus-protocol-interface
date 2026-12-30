import { convertHealthFactorMantissaToNumber } from '..';

describe('convertHealthFactorMantissaToNumber', () => {
  it('converts a 1e18 mantissa to a number', () => {
    expect(convertHealthFactorMantissaToNumber('1372000000000000000')).toBe(1.372);
  });

  it('keeps full precision for values just above 1', () => {
    expect(convertHealthFactorMantissaToNumber('1000000500000000000')).toBe(1.0000005);
  });
});
