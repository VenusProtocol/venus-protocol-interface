import { formatRoundedUsdCents } from '..';

describe('formatRoundedUsdCents', () => {
  it.each([
    { usdCents: '0', isAmountPositive: true, expected: '< $0.01' },
    { usdCents: '0', isAmountPositive: false, expected: '$0' },
    { usdCents: '12345', isAmountPositive: true, expected: '$123.45' },
  ])(
    'formats $usdCents cents (positive: $isAmountPositive) as $expected',
    ({ expected, ...input }) => {
      expect(formatRoundedUsdCents(input)).toBe(expected);
    },
  );
});
