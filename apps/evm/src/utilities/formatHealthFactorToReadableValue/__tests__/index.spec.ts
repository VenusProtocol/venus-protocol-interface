import { formatHealthFactorToReadableValue } from '..';

describe('formatHealthFactorToReadableValue', () => {
  it.each([
    [0.8, '0.80'],
    [1.2, '1.20'],
    [2, '2.00'],
    [1.236, '1.23'],
    [100, '100.00'],
    [150, '> 100'],
    [Number.POSITIVE_INFINITY, '> 100'],
  ])('formats %s with fixed decimals', (value, expected) => {
    expect(formatHealthFactorToReadableValue({ value, hasFixedDecimals: true })).toBe(expected);
  });

  it.each([
    [0.8, '0.8'],
    [2, '2'],
    [1.236, '1.23'],
    [150, '> 100'],
  ])('formats %s without trailing zeros by default', (value, expected) => {
    expect(formatHealthFactorToReadableValue({ value })).toBe(expected);
  });
});
