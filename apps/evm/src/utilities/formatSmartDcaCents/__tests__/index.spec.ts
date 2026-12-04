import BigNumber from 'bignumber.js';

import { formatSmartDcaCents } from '..';

describe('formatSmartDcaCents', () => {
  it('always shows two decimals', () => {
    expect(formatSmartDcaCents({ value: new BigNumber(61240) })).toBe('$612.40');
    expect(formatSmartDcaCents({ value: new BigNumber(2900000) })).toBe('$29,000.00');
  });

  it('adds a sign when asked', () => {
    expect(formatSmartDcaCents({ value: new BigNumber(12081), sign: true })).toBe('+$120.81');
    expect(formatSmartDcaCents({ value: new BigNumber(-500), sign: true })).toBe('−$5.00');
  });

  it('does not show a sign for values that round to zero', () => {
    expect(formatSmartDcaCents({ value: new BigNumber(-0.4) })).toBe('$0.00');
  });
});
