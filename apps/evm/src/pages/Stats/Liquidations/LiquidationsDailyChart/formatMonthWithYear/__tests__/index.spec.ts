import { formatMonthWithYear } from '..';

describe('formatMonthWithYear', () => {
  it('formats the month of the day with its year, in UTC', () => {
    expect(formatMonthWithYear('2020-11-01')).toBe('Nov 2020');
  });
});
