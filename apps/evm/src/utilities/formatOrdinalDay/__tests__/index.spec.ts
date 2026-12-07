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

  it.each([
    ['zh-Hans', '6日'],
    ['zh-Hant', '6日'],
    ['ja', '6日'],
    ['tr', '6.'],
    ['vi', '6'],
    ['th', '6'],
  ])('formats the day in %s', (locale, expected) => {
    expect(formatOrdinalDay(new Date(2026, 0, 6), locale)).toBe(expected);
  });
});
