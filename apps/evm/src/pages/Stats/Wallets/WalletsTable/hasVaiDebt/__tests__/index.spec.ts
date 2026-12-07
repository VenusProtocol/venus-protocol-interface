import { hasVaiDebt } from '..';

describe('hasVaiDebt', () => {
  it.each([
    { vaiDebtMantissa: '213289547865432', vaiDebtUsdCents: '0', expected: true },
    { vaiDebtMantissa: '0', vaiDebtUsdCents: '0', expected: false },
    { vaiDebtMantissa: null, vaiDebtUsdCents: '12345', expected: true },
    { vaiDebtMantissa: null, vaiDebtUsdCents: '0', expected: false },
    { vaiDebtMantissa: undefined, vaiDebtUsdCents: '12345', expected: true },
    { vaiDebtMantissa: undefined, vaiDebtUsdCents: undefined, expected: false },
  ])(
    'returns $expected for mantissa $vaiDebtMantissa and $vaiDebtUsdCents cents',
    ({ expected, ...wallet }) => {
      expect(hasVaiDebt(wallet)).toBe(expected);
    },
  );
});
