import { PLACEHOLDER_KEY } from 'constants/placeholders';
import { formatNullableCount, formatNullableUsdCents } from '..';

describe('formatNullableUsdCents', () => {
  it.each([
    ['12345', '$123.45'],
    ['0', '$0'],
    [null, PLACEHOLDER_KEY],
    [undefined, PLACEHOLDER_KEY],
  ])('formats %s as %s', (usdCents, expected) => {
    expect(formatNullableUsdCents(usdCents)).toBe(expected);
  });
});

describe('formatNullableCount', () => {
  it.each([
    [1234, '1,234'],
    [0, '0'],
    [null, PLACEHOLDER_KEY],
    [undefined, PLACEHOLDER_KEY],
  ])('formats %s as %s', (count, expected) => {
    expect(formatNullableCount(count)).toBe(expected);
  });
});
