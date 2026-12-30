import BigNumber from 'bignumber.js';

import { getSmartDcaUsdAmount } from '..';

describe('getSmartDcaUsdAmount', () => {
  it('converts cents to dollars', () => {
    expect(getSmartDcaUsdAmount(new BigNumber(12345))).toBe(123.45);
  });

  it('keeps an unknown amount unknown', () => {
    expect(getSmartDcaUsdAmount(undefined)).toBeUndefined();
  });
});
