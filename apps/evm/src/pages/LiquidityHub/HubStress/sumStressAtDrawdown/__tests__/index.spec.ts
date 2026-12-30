import { sumStressAtDrawdown } from '..';
import { makePoints } from '../../__testUtils__/fakeStress';

const rows = [
  { id: '0x1', resourceName: 'A', points: makePoints(1) },
  { id: '0x2', resourceName: 'B', points: makePoints(2) },
  { id: '0x3', resourceName: 'C', points: null },
];

describe('sumStressAtDrawdown', () => {
  it('sums the point at the drawdown over the covered resources', () => {
    const totals = sumStressAtDrawdown({ rows, drawdownPercentage: 30 });

    expect(totals.stressedEligibleDebtUsdCents.toFixed()).toBe('9000');
    expect(totals.stressedBadDebtUsdCents.toFixed()).toBe('900');
  });

  it('returns 0 when no resource is covered', () => {
    const totals = sumStressAtDrawdown({ rows: [rows[2]], drawdownPercentage: 30 });

    expect(totals.stressedBadDebtUsdCents.toFixed()).toBe('0');
  });
});
