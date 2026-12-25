import { formatSmartDcaDate } from '..';

describe('formatSmartDcaDate', () => {
  const date = new Date('2026-12-06T12:00:00Z');

  it('formats in English by default', () => {
    expect(formatSmartDcaDate(date, 'fullDate')).toBe('Dec 6, 2026');
  });

  it('formats in the given language', () => {
    expect(formatSmartDcaDate(date, 'fullDate', 'zh-Hans')).toBe('2026年12月6日');
    expect(formatSmartDcaDate(date, 'shortDate', 'ja')).toBe('12月6日');
    expect(formatSmartDcaDate(date, 'fullDate', 'tr')).toBe('6 Ara 2026');
  });

  it('uses the Gregorian calendar for Thai', () => {
    expect(formatSmartDcaDate(date, 'fullDate', 'th')).toContain('2026');
  });
});
