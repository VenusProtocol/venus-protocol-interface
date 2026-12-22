import { screen, within } from '@testing-library/react';

// Cells of one column in the desktop table, row by row
export const getTableColumnCells = (columnLabel: string) => {
  const table = screen.getAllByRole('table')[0];
  const columnIndex = within(table)
    .getAllByRole('columnheader')
    // A sorted header also holds screen reader text
    .findIndex(header => within(header).queryByText(columnLabel) !== null);
  if (columnIndex === -1) {
    throw new Error(`No column "${columnLabel}"`);
  }

  const [, ...rows] = within(table).getAllByRole('row');

  return rows.map(row => within(row).getAllByRole('cell')[columnIndex]);
};

// Texts of one column in the desktop table, row by row
export const getTableColumnTexts = (columnLabel: string) =>
  getTableColumnCells(columnLabel).map(cell => cell.textContent);
