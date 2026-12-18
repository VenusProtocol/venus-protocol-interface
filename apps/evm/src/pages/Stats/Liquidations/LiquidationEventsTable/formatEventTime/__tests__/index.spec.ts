import { t } from 'libs/translations';
import { type FormatEventTimeInput, formatEventTime } from '..';

const initialTimeZone = process.env.TZ;

describe('formatEventTime', () => {
  afterEach(() => {
    process.env.TZ = initialTimeZone;
  });

  it('formats the event date and time with the date format of the app language', () => {
    process.env.TZ = 'UTC';

    expect(formatEventTime({ blockTimestamp: '2026-11-29T10:17:25.000Z', t })).toBe(
      'Nov 29, 2026 10:17 AM',
    );
  });

  it('formats the event date and time in Japanese when the app language is Japanese', () => {
    process.env.TZ = 'UTC';
    const translateInJapanese: FormatEventTimeInput['t'] = (key, options) =>
      t(key, { ...options, lng: 'ja' });

    expect(
      formatEventTime({ blockTimestamp: '2026-11-29T10:17:25.000Z', t: translateInJapanese }),
    ).toBe('2026年11月29日 10:17');
  });
});
