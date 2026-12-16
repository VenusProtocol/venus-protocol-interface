import BigNumber from 'bignumber.js';

import { getSmartDcaAmountError } from '..';

const input = {
  minAmountTokens: new BigNumber(100),
  balanceTokens: new BigNumber(500),
};

describe('getSmartDcaAmountError', () => {
  it('returns no error for an empty or zero amount', () => {
    expect(getSmartDcaAmountError({ ...input, amountTokens: new BigNumber(Number.NaN) })).toBe(
      undefined,
    );
    expect(getSmartDcaAmountError({ ...input, amountTokens: new BigNumber(0) })).toBe(undefined);
  });

  it('checks the minimum before the balance', () => {
    expect(
      getSmartDcaAmountError({
        ...input,
        amountTokens: new BigNumber(50),
        balanceTokens: new BigNumber(10),
      }),
    ).toBe('belowMinimum');
  });

  it('flags an amount above the balance', () => {
    expect(getSmartDcaAmountError({ ...input, amountTokens: new BigNumber(600) })).toBe(
      'insufficientBalance',
    );
  });

  it('skips the balance check when the balance is unknown', () => {
    expect(
      getSmartDcaAmountError({
        ...input,
        amountTokens: new BigNumber(600),
        balanceTokens: undefined,
      }),
    ).toBe(undefined);
  });
});
