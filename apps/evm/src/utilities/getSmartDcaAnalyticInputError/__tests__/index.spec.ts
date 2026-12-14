import { getSmartDcaAnalyticInputError } from '..';

describe('getSmartDcaAnalyticInputError', () => {
  it.each([
    [{ amountError: 'belowMinimum' as const }, 'below_minimum'],
    [{ amountError: 'insufficientBalance' as const }, 'insufficient_balance'],
    [{ amountError: 'belowMinimum' as const, isMonthsValid: false }, 'below_minimum'],
    [{ isMonthsValid: false }, 'months_out_of_range'],
    [{}, undefined],
  ])('maps %o to %s', (input, expected) => {
    expect(getSmartDcaAnalyticInputError(input)).toBe(expected);
  });
});
