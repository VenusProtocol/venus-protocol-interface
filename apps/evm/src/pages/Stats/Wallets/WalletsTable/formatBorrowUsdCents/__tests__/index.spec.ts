import { maxUint256 } from 'viem';
import { formatBorrowUsdCents } from '..';

describe('formatBorrowUsdCents', () => {
  it.each([
    { totalBorrowUsdCents: '0', healthFactorMantissa: '0', expected: '< $0.01' },
    { totalBorrowUsdCents: '0', healthFactorMantissa: maxUint256.toString(), expected: '$0' },
    {
      totalBorrowUsdCents: '12345',
      healthFactorMantissa: '1500000000000000000',
      expected: '$123.45',
    },
  ])('formats $totalBorrowUsdCents cents as $expected', ({ expected, ...wallet }) => {
    expect(formatBorrowUsdCents(wallet)).toBe(expected);
  });
});
