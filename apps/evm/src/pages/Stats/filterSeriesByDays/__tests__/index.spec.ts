import { filterSeriesByDays } from '..';

const series = [
  { blockTimestamp: '2026-01-01T00:00:00.000Z' },
  { blockTimestamp: '2026-01-10T00:00:00.000Z' },
  { blockTimestamp: '2026-01-21T00:00:00.000Z' },
  { blockTimestamp: '2026-01-31T00:00:00.000Z' },
];

describe('filterSeriesByDays', () => {
  it('keeps the points of the last days, including the start day', () => {
    expect(filterSeriesByDays({ series, days: 10 })).toEqual([
      { blockTimestamp: '2026-01-21T00:00:00.000Z' },
      { blockTimestamp: '2026-01-31T00:00:00.000Z' },
    ]);
  });

  it('keeps every point when the period covers the series', () => {
    expect(filterSeriesByDays({ series, days: 365 })).toEqual(series);
  });

  it('accepts timestamps in milliseconds', () => {
    const msSeries = series.map(point => ({ blockTimestamp: Date.parse(point.blockTimestamp) }));

    expect(filterSeriesByDays({ series: msSeries, days: 10 })).toEqual(msSeries.slice(2));
  });

  it('returns an empty series as is', () => {
    expect(filterSeriesByDays({ series: [], days: 30 })).toEqual([]);
  });
});
