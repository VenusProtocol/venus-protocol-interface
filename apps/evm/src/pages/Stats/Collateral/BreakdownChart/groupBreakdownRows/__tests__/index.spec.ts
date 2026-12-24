import { groupBreakdownRows } from '..';
import { OTHERS_KEY } from '../../../../HistoricalMarketChart/constants';
import { TOP_ASSET_COUNT } from '../../../../constants';
import type { BreakdownRow } from '../../../types';

const createRows = (count: number): BreakdownRow[] =>
  Array.from({ length: count }, (_, index) => ({
    marketAddress: `0x${index}`,
    label: `Market ${index}`,
    attributedDebtUsdCents: String((index + 1) * 100),
    share: (index + 1) / 100,
  }));

describe('groupBreakdownRows', () => {
  it('sorts the rows by share and adds no others row up to the limit', () => {
    const rows = createRows(TOP_ASSET_COUNT);

    expect(groupBreakdownRows({ rows, othersLabel: 'Others' })).toEqual([...rows].reverse());
  });

  it('adds the rows past the limit into the others row', () => {
    const rows = createRows(TOP_ASSET_COUNT + 2);
    const result = groupBreakdownRows({ rows, othersLabel: 'Others' });
    const othersRow = result[TOP_ASSET_COUNT];

    expect(result).toHaveLength(TOP_ASSET_COUNT + 1);
    expect(result.slice(0, TOP_ASSET_COUNT)).toEqual([...rows].reverse().slice(0, TOP_ASSET_COUNT));
    expect(othersRow).toMatchObject({
      marketAddress: OTHERS_KEY,
      label: 'Others',
      attributedDebtUsdCents: '300',
    });
    expect(othersRow.share).toBeCloseTo(0.03);
  });

  it('does not change the order of the input rows', () => {
    const rows = createRows(3);

    groupBreakdownRows({ rows, othersLabel: 'Others' });

    expect(rows).toEqual(createRows(3));
  });
});
