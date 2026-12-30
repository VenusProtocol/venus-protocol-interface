import { formatPeriod } from '..';

describe('formatPeriod', () => {
  it('formats the start and the end of the four hour period', () => {
    const period = formatPeriod({ startsAt: '2026-12-23T04:00:00.000Z', languageTag: 'en' });

    expect(period.replace(/\s/g, ' ')).toBe('Dec 23, 2026, 04:00 – 08:00 UTC');
  });
});
