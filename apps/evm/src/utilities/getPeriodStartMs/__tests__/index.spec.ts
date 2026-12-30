import { ONE_DAY_MS } from 'constants/time';
import { getPeriodStartMs } from '..';

const NOW_MS = Date.UTC(2026, 11, 1, 12, 30, 45, 500);

describe('getPeriodStartMs', () => {
  it('returns the start of the period, rounded down to the minute', () => {
    expect(getPeriodStartMs({ days: 7, nowMs: NOW_MS })).toBe(
      Date.UTC(2026, 11, 1, 12, 30) - 7 * ONE_DAY_MS,
    );
  });

  it('returns no start for the whole history', () => {
    expect(getPeriodStartMs({ nowMs: NOW_MS })).toBeUndefined();
  });
});
