import { formatOrdinalDay } from '..';

describe('formatOrdinalDay', () => {
  it.each([
    [1, '1st'],
    [2, '2nd'],
    [3, '3rd'],
    [11, '11th'],
    [15, '15th'],
    [22, '22nd'],
  ])('formats day %s', (day, expected) => {
    expect(formatOrdinalDay(new Date(2026, 0, day))).toBe(expected);
  });
});
