import { formatDayWithYear } from '..';

describe('formatDayWithYear', () => {
  it('formats the day with its year, in UTC', () => {
    expect(formatDayWithYear('2020-11-26')).toBe('Nov 26, 2020');
  });
});
