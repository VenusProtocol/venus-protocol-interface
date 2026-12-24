import { cn } from '@venusprotocol/ui';

import { Table, type TableProps } from 'components';

export type StatsTableProps<R> = Omit<
  TableProps<R>,
  'variant' | 'breakpoint' | 'minWidth' | 'tableLayout'
>;

export function StatsTable<R>({
  data,
  columns,
  title,
  header,
  className,
  ...otherProps
}: StatsTableProps<R>) {
  return (
    <Table
      variant="secondary"
      tableLayout="auto"
      data={data}
      title={title}
      header={header}
      columns={columns}
      className={cn((!!title || !!header) && 'pt-4 sm:pt-6', className)}
      titleClassName="px-4 sm:px-6"
      headerClassName="px-4 sm:px-6"
      tableHeaderClassName="border-b border-subtle [&_th:first-child]:pl-4 sm:[&_th:first-child]:pl-6 [&_th:last-child]:pr-4 sm:[&_th:last-child]:pr-6"
      tableRowClassName="whitespace-nowrap [&>td:first-child]:pl-4 sm:[&>td:first-child]:pl-6 [&>td:last-child]:pr-4 sm:[&>td:last-child]:pr-6"
      {...otherProps}
    />
  );
}
