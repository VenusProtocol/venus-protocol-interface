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
});
