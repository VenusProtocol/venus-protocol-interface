import { selectDayTickFormatter } from '..';
import { formatDayShort } from '../../../../formatDayShort';
import { formatMonthWithYear } from '../../formatMonthWithYear';

describe('selectDayTickFormatter', () => {
  it('labels days when the series covers 90 days or less', () => {
    expect(selectDayTickFormatter([{ day: '2026-09-02' }, { day: '2026-12-01' }])).toBe(
      formatDayShort,
    );
  });

  it('labels months with their year when the series covers more than 90 days', () => {
    expect(selectDayTickFormatter([{ day: '2020-11-26' }, { day: '2026-12-01' }])).toBe(
      formatMonthWithYear,
    );
  });

  it('labels days for an empty series', () => {
    expect(selectDayTickFormatter([])).toBe(formatDayShort);
  });
});
