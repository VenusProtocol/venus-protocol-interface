import BigNumber from 'bignumber.js';

import { formatSmartDcaPercentageChange } from '..';

describe('formatSmartDcaPercentageChange', () => {
  it('formats a gain with a plus sign', () => {
    expect(formatSmartDcaPercentageChange(new BigNumber(2.2761))).toBe('+2.28%');
  });

  it('formats a loss with a minus sign', () => {
    expect(formatSmartDcaPercentageChange(new BigNumber(-0.56))).toBe('−0.56%');
  });

  it('formats a change that rounds to zero as a gain', () => {
    expect(formatSmartDcaPercentageChange(new BigNumber(-0.001))).toBe('+0.00%');
  });
});
