import BigNumber from 'bignumber.js';

import { getSmartDcaSignClassName } from '..';

describe('getSmartDcaSignClassName', () => {
  it('returns the danger color for negative amounts, however small', () => {
    expect(getSmartDcaSignClassName(new BigNumber(-125))).toBe('text-danger');
    expect(getSmartDcaSignClassName(new BigNumber(-0.035))).toBe('text-danger');
  });

  it('returns the success color for zero and positive amounts', () => {
    expect(getSmartDcaSignClassName(new BigNumber(0))).toBe('text-success');
    expect(getSmartDcaSignClassName(new BigNumber(0.34))).toBe('text-success');
    expect(getSmartDcaSignClassName(new BigNumber(320))).toBe('text-success');
  });

  it('returns nothing when the amount is missing', () => {
    expect(getSmartDcaSignClassName(undefined)).toBeUndefined();
    expect(getSmartDcaSignClassName(new BigNumber(Number.NaN))).toBeUndefined();
  });
});
