import { formatDayWithYear } from '..';

describe('formatDayWithYear', () => {
  it('formats the day with its year in the given language', () => {
    expect(formatDayWithYear({ day: '2020-11-26', languageTag: 'en' })).toBe('Nov 26, 2020');
    expect(formatDayWithYear({ day: '2020-11-26', languageTag: 'ja' })).toBe('2020年11月26日');
  });
});
