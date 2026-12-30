import { formatTooltipDate } from '..';

const timestampMs = Date.UTC(2026, 11, 14);
const initialTimeZone = process.env.TZ;

describe('formatTooltipDate', () => {
  afterEach(() => {
    process.env.TZ = initialTimeZone;
  });

  it('formats the UTC day with its year in the given language', () => {
    expect(formatTooltipDate({ timestampMs, languageTag: 'en' })).toBe('Dec 14, 2026');
    expect(formatTooltipDate({ timestampMs, languageTag: 'ja' })).toBe('2026年12月14日');
  });

  it('formats the year with the Gregorian calendar', () => {
    expect(formatTooltipDate({ timestampMs, languageTag: 'th' })).toBe('14 ธ.ค. 2026');
  });

  it('formats the UTC day in a time zone west of UTC', () => {
    process.env.TZ = 'America/New_York';

    expect(formatTooltipDate({ timestampMs, languageTag: 'en' })).toBe('Dec 14, 2026');
  });

  it('adds the UTC time when asked', () => {
    const afternoonTimestampMs = Date.UTC(2026, 11, 1, 16);

    expect(
      formatTooltipDate({ timestampMs: afternoonTimestampMs, languageTag: 'en', withTime: true }),
    ).toBe('Dec 1, 2026, 16:00 UTC');
  });
});
