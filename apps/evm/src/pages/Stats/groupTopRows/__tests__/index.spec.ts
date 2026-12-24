import { groupTopRows } from '..';

const mergeOtherRows = (rows: number[]) => rows.reduce((total, row) => total + row, 0);

describe('groupTopRows', () => {
  it('merges the rows past the limit into one last row', () => {
    expect(groupTopRows({ sortedRows: [5, 4, 3, 2, 1], topCount: 2, mergeOtherRows })).toEqual([
      5, 4, 6,
    ]);
  });

  it('returns the rows unchanged up to the limit', () => {
    expect(groupTopRows({ sortedRows: [5, 4], topCount: 2, mergeOtherRows })).toEqual([5, 4]);
  });
});
