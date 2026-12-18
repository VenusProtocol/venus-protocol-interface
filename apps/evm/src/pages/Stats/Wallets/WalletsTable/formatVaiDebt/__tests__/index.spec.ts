import { formatVaiDebt } from '..';

describe('formatVaiDebt', () => {
  it('formats VAI debt', () => {
    expect(formatVaiDebt('150')).toBe('$1.5');
  });

  it.each(['0', undefined])('returns a dash for %s', vaiDebtUsdCents => {
    expect(formatVaiDebt(vaiDebtUsdCents)).toBe('-');
  });
});
