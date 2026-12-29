import { selectDayTickFormatter } from '..';

describe('selectDayTickFormatter', () => {
  it('labels days when the series covers 90 days or less', () => {
    const formatTick = selectDayTickFormatter({
      series: [{ day: '2026-09-02' }, { day: '2026-12-01' }],
      languageTag: 'en',
    });

    expect(formatTick('2026-12-01')).toBe('Dec 1');
  });

  it('labels months with their year when the series covers more than 90 days', () => {
    const formatTick = selectDayTickFormatter({
      series: [{ day: '2020-11-26' }, { day: '2026-12-01' }],
      languageTag: 'en',
    });

    expect(formatTick('2026-12-01')).toBe('Dec 2026');
  });

  it('labels days for an empty series', () => {
    expect(selectDayTickFormatter({ series: [], languageTag: 'en' })('2026-12-01')).toBe('Dec 1');
  });

  it('labels days with their time when asked to', () => {
    const formatTick = selectDayTickFormatter({
      series: [{ day: '2026-12-01T04:00:00.000Z' }],
      languageTag: 'en',
      withTime: true,
    });

    expect(formatTick('2026-12-01T04:00:00.000Z')).toBe('Dec 1, 04:00');
  });

  it('uses the given language', () => {
    const formatTick = selectDayTickFormatter({
      series: [{ day: '2026-12-01' }],
      languageTag: 'ja',
    });

    expect(formatTick('2026-12-01')).toBe('12月1日');
  });
});
