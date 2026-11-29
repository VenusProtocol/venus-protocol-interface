import { getSmartDcaBuyDates } from '..';

describe('getSmartDcaBuyDates', () => {
  it('returns one buy per month at the same UTC time', () => {
    const firstBuyDate = new Date(Date.UTC(2026, 10, 14, 16));

    expect(getSmartDcaBuyDates({ firstBuyDate, count: 3 }).map(date => date.toISOString())).toEqual(
      ['2026-11-14T16:00:00.000Z', '2026-12-14T16:00:00.000Z', '2027-01-14T16:00:00.000Z'],
    );
  });
});
