import { fireEvent, screen, within } from '@testing-library/react';

import type { TableColumn } from 'components';
import { t } from 'libs/translations';
import { getTableColumnTexts } from 'testUtils/getTableColumnTexts';
import { renderComponent } from 'testUtils/render';
import { PaginatedStatsTable } from '..';
import { ROWS_PER_PAGE } from '../../constants';

interface Row {
  id: string;
  value: number;
}

const PAGE_PARAM_KEY = 'testPage';
const ROW_COUNT = 25;

const rows: Row[] = Array.from({ length: ROW_COUNT }, (_, index) => ({
  id: `row-${index}`,
  value: index + 1,
}));

const valueColumn: TableColumn<Row> = {
  key: 'value',
  label: 'Value',
  selectOptionLabel: 'Value',
  renderCell: row => String(row.value),
  sortRows: (rowA, rowB, direction) =>
    direction === 'asc' ? rowA.value - rowB.value : rowB.value - rowA.value,
};

const columns: TableColumn<Row>[] = [
  {
    key: 'id',
    label: 'Id',
    selectOptionLabel: 'Id',
    renderCell: row => row.id,
  },
  valueColumn,
];

const renderTable = (routerInitialEntries?: string[]) =>
  renderComponent(
    <PaginatedStatsTable
      data={rows}
      columns={columns}
      rowKeyExtractor={row => row.id}
      pageParamKey={PAGE_PARAM_KEY}
      initialOrder={{ orderBy: valueColumn, orderDirection: 'desc' }}
    />,
    { routerInitialEntries },
  );

describe('PaginatedStatsTable', () => {
  it('shows the first page of the rows sorted across every page', () => {
    renderTable();

    expect(getTableColumnTexts('Value')).toEqual(
      Array.from({ length: ROWS_PER_PAGE }, (_, index) => String(ROW_COUNT - index)),
    );
    expect(
      screen.getByText(
        t('pagination.itemsOf', {
          firstItemNumber: 1,
          currentPageLastIndex: ROWS_PER_PAGE,
          itemsCount: ROW_COUNT,
        }),
      ),
    ).toBeInTheDocument();
  });

  it('shows the page from the URL', () => {
    renderTable([`/?${PAGE_PARAM_KEY}=3`]);

    expect(getTableColumnTexts('Value')).toEqual(['5', '4', '3', '2', '1']);
  });

  it('goes back to the first page when the sort changes', () => {
    renderTable([`/?${PAGE_PARAM_KEY}=2`]);

    const table = screen.getAllByRole('table')[0];
    fireEvent.click(within(table).getByRole('button', { name: /Value/ }));

    expect(getTableColumnTexts('Value')).toEqual(
      Array.from({ length: ROWS_PER_PAGE }, (_, index) => String(index + 1)),
    );
  });
});
