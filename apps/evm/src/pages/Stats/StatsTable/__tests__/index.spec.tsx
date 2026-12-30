import { fireEvent, screen, within } from '@testing-library/react';
import type { TableColumn } from 'components';
import { getTableColumnTexts } from 'testUtils/getTableColumnTexts';
import { renderComponent } from 'testUtils/render';
import { StatsTable } from '..';

const COLUMN_COUNT = 20;

const columns: TableColumn<string>[] = Array.from({ length: COLUMN_COUNT }, (_, index) => ({
  key: `column-${index}`,
  label: `Column ${index}`,
  selectOptionLabel: `Column ${index}`,
  renderCell: row => `${row} ${index}`,
}));

describe('StatsTable', () => {
  let scrollWidthSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    scrollWidthSpy = vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(5000);
  });

  afterEach(() => {
    scrollWidthSpy.mockRestore();
  });

  it('keeps every column when the table is wider than its container', () => {
    renderComponent(<StatsTable columns={columns} data={['Cell']} rowKeyExtractor={row => row} />);

    columns.forEach((column, index) => {
      expect(getTableColumnTexts(String(column.label))).toEqual([`Cell ${index}`]);
    });
  });

  it('shows the table at every screen size and sorts it from the column headers', () => {
    const sortableColumns: TableColumn<number>[] = [
      {
        key: 'amount',
        label: 'Amount',
        selectOptionLabel: 'Amount',
        sortRows: (a, b, direction) => (direction === 'asc' ? a - b : b - a),
        renderCell: row => `${row}`,
      },
    ];

    renderComponent(
      <StatsTable columns={sortableColumns} data={[2, 3, 1]} rowKeyExtractor={row => `${row}`} />,
    );

    const table = screen.getByRole('table');
    expect(table.parentElement).not.toHaveClass('hidden');

    const sortButton = within(table).getByRole('button', { name: /Amount/ });
    fireEvent.click(sortButton);
    expect(getTableColumnTexts('Amount')).toEqual(['3', '2', '1']);

    fireEvent.click(sortButton);
    expect(getTableColumnTexts('Amount')).toEqual(['1', '2', '3']);
  });

  it('centers a text placeholder with space around it', () => {
    renderComponent(
      <StatsTable
        columns={columns}
        data={[]}
        rowKeyExtractor={row => row}
        placeholder="Nothing to show"
      />,
    );

    expect(screen.getByText('Nothing to show')).toHaveClass('px-4', 'py-6', 'text-center');
  });

  it('lets a long title grow past one line', () => {
    renderComponent(
      <StatsTable
        title="Long title"
        columns={columns}
        data={['Cell']}
        rowKeyExtractor={row => row}
      />,
    );

    const title = screen.getByText('Long title');
    expect(title).toHaveClass('h-auto', 'min-h-8');
    expect(title).not.toHaveClass('h-8');
  });
});
