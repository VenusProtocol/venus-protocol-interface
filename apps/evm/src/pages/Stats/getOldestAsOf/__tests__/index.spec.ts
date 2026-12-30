import { getOldestAsOf } from '..';

const olderAsOf = { blockNumber: '1', blockTimestamp: '2026-11-30T06:00:00.000Z' };
const newerAsOf = { blockNumber: '2', blockTimestamp: '2026-11-30T07:30:00.000Z' };

describe('getOldestAsOf', () => {
  it('returns the oldest snapshot time and skips the missing ones', () => {
    expect(getOldestAsOf([newerAsOf, undefined, olderAsOf, null])).toBe(olderAsOf);
  });

  it('returns undefined when all snapshot times are missing', () => {
    expect(getOldestAsOf([undefined, null])).toBeUndefined();
  });
});
