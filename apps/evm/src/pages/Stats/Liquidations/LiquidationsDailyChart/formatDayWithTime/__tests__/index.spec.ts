import { formatDayWithTime } from '..';

describe('formatDayWithTime', () => {
  it('formats the UTC day and time in the given language', () => {
    expect(formatDayWithTime({ day: '2026-12-23T04:00:00.000Z', languageTag: 'en' })).toBe(
      'Dec 23, 04:00',
    );
    expect(formatDayWithTime({ day: '2026-12-23T00:00:00.000Z', languageTag: 'ja' })).toBe(
      '12月23日 00:00',
    );
  });
});
