import { getYAxisDomain } from '..';
import type { ChartDatum } from '../../types';

const buildDatum = (supplyTotal: number, borrowTotal: number) =>
  ({ supplyTotal, borrowTotal }) as ChartDatum;

describe('getYAxisDomain', () => {
  it('uses one even step above and below 0', () => {
    expect(getYAxisDomain([buildDatum(100_000_000, 8_000_000)])).toEqual({
      domain: [-30_000_000, 120_000_000],
      ticks: [-30_000_000, 0, 30_000_000, 60_000_000, 90_000_000, 120_000_000],
    });
  });

  it('leaves space above the largest supply and below the largest borrow', () => {
    const { domain } = getYAxisDomain([buildDatum(105_000_000, 15_000_000)]);

    expect(domain[0]).toBeLessThan(-15_000_000);
    expect(domain[1]).toBeGreaterThan(105_000_000);
  });

  it('starts at 0 without borrows', () => {
    expect(getYAxisDomain([buildDatum(100_000_000, 0)]).ticks[0]).toBe(0);
  });

  it('returns a flat axis without data', () => {
    expect(getYAxisDomain([])).toEqual({ domain: [0, 0], ticks: [0] });
  });
});
