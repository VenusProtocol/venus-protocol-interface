import { formatAccountCount } from '..';

describe('formatAccountCount', () => {
  it('formats the count', () => {
    expect(formatAccountCount(1815)).toBe('1,815');
  });

  it.each([null, undefined])('returns a dash for %s', accountCount => {
    expect(formatAccountCount(accountCount)).toBe('-');
  });
});
