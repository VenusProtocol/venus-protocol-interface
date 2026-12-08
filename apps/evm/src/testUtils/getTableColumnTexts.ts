import { screen, within } from '@testing-library/react';

// Texts of one column in the desktop table, row by row
export const getTableColumnTexts = (columnLabel: string) => {
  const table = screen.getAllByRole('table')[0];
  const columnIndex = within(table)
    .getAllByRole('columnheader')
    .findIndex(header => header.textContent === columnLabel);
  if (columnIndex === -1) {
    throw new Error(`No column "${columnLabel}"`);
  }

  const [, ...rows] = within(table).getAllByRole('row');

  return rows.map(row => within(row).getAllByRole('cell')[columnIndex].textContent);
};
