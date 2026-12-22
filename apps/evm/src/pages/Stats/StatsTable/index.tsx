import { cn } from '@venusprotocol/ui';
import { useRef } from 'react';

import { Table, type TableProps } from 'components';
import { useFittingColumnCount } from './useFittingColumnCount';

export type StatsTableProps<R> = Omit<
  TableProps<R>,
  'variant' | 'breakpoint' | 'minWidth' | 'tableLayout'
>;

export function StatsTable<R>({
  data,
  columns,
  cardColumns,
  title,
  header,
  className,
  ...otherProps
}: StatsTableProps<R>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const fittingColumnCount = useFittingColumnCount({
    containerRef,
    columnCount: columns.length,
    rows: data,
  });

  return (
    <div ref={containerRef}>
      <Table
        variant="secondary"
        breakpoint="md"
        tableLayout="auto"
        data={data}
        title={title}
        header={header}
        columns={columns.slice(0, fittingColumnCount)}
        cardColumns={cardColumns ?? columns}
        className={cn('md:bg-card', (!!title || !!header) && 'pt-4 sm:pt-6', className)}
        titleClassName="px-[17px] sm:px-[25px] md:px-6"
        headerClassName="px-[17px] sm:px-[25px] md:mb-4 md:px-6 md:py-0"
        tableHeaderClassName="border-b border-subtle [&_th:first-child]:pl-6 [&_th:last-child]:pr-6"
        tableRowClassName="whitespace-nowrap [&>td:first-child]:pl-6 [&>td:last-child]:pr-6"
        cardClassName="border-card bg-card"
        cardTitleClassName="text-p3s **:text-p3s"
        {...otherProps}
      />
    </div>
  );
}
