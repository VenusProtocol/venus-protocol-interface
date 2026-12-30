import { roundUpToScale } from '..';

describe('roundUpToScale', () => {
  // Each top is 4 steps that Recharts keeps: a multiple of half a power of 10, at least 1
  it.each([
    [0.3, 4],
    [2, 4],
    [9, 12],
    [37, 40],
    [3_210, 3_400],
    [4_000, 6_000],
    [105_000_000, 120_000_000],
    [850_000_000, 1_000_000_000],
  ])('rounds %d up to 4 even steps: %d', (value, expected) => {
    expect(roundUpToScale(value)).toBe(expected);
  });

  it('returns 0 for a value of 0 or less', () => {
    expect(roundUpToScale(0)).toBe(0);
    expect(roundUpToScale(-5)).toBe(0);
  });
});
