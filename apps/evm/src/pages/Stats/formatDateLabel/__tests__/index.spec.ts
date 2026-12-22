import { formatDateLabel } from '..';

const timestampMs = Date.UTC(2026, 11, 14);
const initialTimeZone = process.env.TZ;

describe('formatDateLabel', () => {
  afterEach(() => {
    process.env.TZ = initialTimeZone;
  });

  it('formats the UTC day in the given language', () => {
    expect(formatDateLabel({ timestampMs, languageTag: 'en' })).toBe('Dec 14');
    expect(formatDateLabel({ timestampMs, languageTag: 'ja' })).toBe('12月14日');
  });

  it('formats the UTC day in a time zone west of UTC', () => {
    process.env.TZ = 'America/New_York';

    expect(formatDateLabel({ timestampMs, languageTag: 'en' })).toBe('Dec 14');
  });
});
