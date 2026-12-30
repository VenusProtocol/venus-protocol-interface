import { formatDayShort } from '..';

describe('formatDayShort', () => {
  it('formats the day in the given language', () => {
    expect(formatDayShort({ day: '2026-12-14', languageTag: 'en' })).toBe('Dec 14');
    expect(formatDayShort({ day: '2026-12-14', languageTag: 'ja' })).toBe('12月14日');
  });
});
