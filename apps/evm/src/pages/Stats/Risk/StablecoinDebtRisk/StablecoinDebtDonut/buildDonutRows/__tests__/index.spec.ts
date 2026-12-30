import { buildDonutRows } from '..';
import type { StablecoinDebtRow } from '../../../types';

const buildRow = (label: string, dollars: number): StablecoinDebtRow => ({
  marketAddress: `0x${label}`,
  label,
  stablecoinDebtUsdCents: String(dollars * 100),
  stablecoinDebtDollars: dollars,
  nearLiquidationUsdCents: '0',
  nearLiquidationShare: 0,
  withinTenPercentDropUsdCents: null,
});

describe('buildDonutRows', () => {
  it('keeps the five largest collaterals and merges the rest', () => {
    const rows = [1, 7, 3, 5, 2, 6, 4].map(dollars => buildRow(`T${dollars}`, dollars));

    expect(
      buildDonutRows({ rows, othersLabel: 'Others' }).map(
        ({ label, stablecoinDebtUsdCents, stablecoinDebtDollars }) => [
          label,
          stablecoinDebtUsdCents,
          stablecoinDebtDollars,
        ],
      ),
    ).toEqual([
      ['T7', '700', 7],
      ['T6', '600', 6],
      ['T5', '500', 5],
      ['T4', '400', 4],
      ['T3', '300', 3],
      ['Others', '300', 3],
    ]);
  });

  it('adds no merged row when there are five collaterals or fewer', () => {
    const rows = [1, 2, 3, 4, 5].map(dollars => buildRow(`T${dollars}`, dollars));

    expect(buildDonutRows({ rows, othersLabel: 'Others' }).map(({ label }) => label)).toEqual([
      'T5',
      'T4',
      'T3',
      'T2',
      'T1',
    ]);
  });
});
