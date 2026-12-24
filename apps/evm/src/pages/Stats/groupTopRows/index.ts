export interface GroupTopRowsInput<TRow> {
  sortedRows: TRow[];
  topCount: number;
  mergeOtherRows: (otherRows: TRow[]) => TRow;
}

export const groupTopRows = <TRow>({
  sortedRows,
  topCount,
  mergeOtherRows,
}: GroupTopRowsInput<TRow>) =>
  sortedRows.length > topCount
    ? [...sortedRows.slice(0, topCount), mergeOtherRows(sortedRows.slice(topCount))]
    : sortedRows;
