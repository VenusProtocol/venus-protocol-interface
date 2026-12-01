import { formatEventTime } from '..';

describe('formatEventTime', () => {
  it('formats the event date and time in the local time zone', () => {
    expect(formatEventTime('2026-11-29T10:17:25.000Z')).toBe('Nov 29, 2026, 10:17 AM');
  });
});
