import { getSmartDcaBuyDates } from '..';

describe('getSmartDcaBuyDates', () => {
  it('returns one buy per month at the same UTC time', () => {
    const firstBuyDate = new Date(Date.UTC(2026, 10, 14, 16));

    expect(getSmartDcaBuyDates({ firstBuyDate, count: 3 }).map(date => date.toISOString())).toEqual(
      ['2026-11-14T16:00:00.000Z', '2026-12-14T16:00:00.000Z', '2027-01-14T16:00:00.000Z'],
    );
  });

  it('keeps one buy per month when the day does not exist', () => {
    const firstBuyDate = new Date(Date.UTC(2027, 0, 31, 16));

    expect(getSmartDcaBuyDates({ firstBuyDate, count: 3 }).map(date => date.toISOString())).toEqual(
      ['2027-01-31T16:00:00.000Z', '2027-02-28T16:00:00.000Z', '2027-03-31T16:00:00.000Z'],
    );
  });
});
