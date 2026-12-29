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
  placeholder,
  ...otherProps
}: StatsTableProps<R>) {
  return (
    <Table
      variant="secondary"
      tableLayout="auto"
      stickyFirstColumn
      showScrollFade
      data={data}
      title={title}
      header={header}
      columns={columns}
      className={cn((!!title || !!header) && 'pt-4 sm:pt-6', className)}
      titleClassName="h-auto min-h-8 px-4 sm:px-6"
      headerClassName="px-4 sm:px-6"
      tableHeaderClassName="border-b border-subtle [&_th:first-child]:pl-4 sm:[&_th:first-child]:pl-6 [&_th:last-child]:pr-4 sm:[&_th:last-child]:pr-6"
      tableRowClassName="whitespace-nowrap max-sm:[&>td:first-child_p]:w-max max-sm:[&>td:first-child_p]:max-w-28 max-sm:[&>td:first-child_p]:whitespace-normal [&>td:first-child]:pl-4 sm:[&>td:first-child]:pl-6 [&>td:last-child]:pr-4 sm:[&>td:last-child]:pr-6"
      placeholder={
        typeof placeholder === 'string' ? (
          <p className="px-4 py-6 text-center text-secondary sm:px-6">{placeholder}</p>
        ) : (
          placeholder
        )
      }
      {...otherProps}
    />
  );
}
