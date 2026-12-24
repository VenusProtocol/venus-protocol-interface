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
      breakpoint="md"
      tableLayout="auto"
      data={data}
      title={title}
      header={header}
      columns={columns}
      className={cn('md:bg-card', (!!title || !!header) && 'pt-4 sm:pt-6', className)}
      titleClassName="px-[17px] sm:px-[25px] md:px-6"
      headerClassName="px-[17px] sm:px-[25px] md:mb-4 md:px-6 md:py-0"
      tableHeaderClassName="border-b border-subtle [&_th:first-child]:pl-6 [&_th:last-child]:pr-6"
      tableRowClassName="whitespace-nowrap [&>td:first-child]:pl-6 [&>td:last-child]:pr-6"
      cardClassName="border-card bg-card"
      cardTitleClassName="text-p3s **:text-p3s"
      {...otherProps}
    />
  );
}
