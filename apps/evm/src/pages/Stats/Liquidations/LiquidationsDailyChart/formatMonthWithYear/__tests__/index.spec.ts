import { formatMonthWithYear } from '..';

describe('formatMonthWithYear', () => {
  it('formats the month of the day with its year in the given language', () => {
    expect(formatMonthWithYear({ day: '2020-11-01', languageTag: 'en' })).toBe('Nov 2020');
    expect(formatMonthWithYear({ day: '2020-11-01', languageTag: 'ja' })).toBe('2020年11月');
    expect(formatMonthWithYear({ day: '2020-11-01', languageTag: 'th' })).toBe('พ.ย. 2020');
  });
});
