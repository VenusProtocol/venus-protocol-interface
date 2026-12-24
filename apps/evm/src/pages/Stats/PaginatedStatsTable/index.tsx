import { useMemo, useRef, useState } from 'react';

import { type Order, Pagination } from 'components';
import { useUrlPagination } from 'hooks/useUrlPagination';
import { StatsTable, type StatsTableProps } from '../StatsTable';
import { ROWS_PER_PAGE } from '../constants';

export interface PaginatedStatsTableProps<R>
  extends Omit<StatsTableProps<R>, 'order' | 'onOrderChange'> {
  pageParamKey: string;
}

export function PaginatedStatsTable<R>({
  data,
  initialOrder,
  pageParamKey,
  ...otherProps
}: PaginatedStatsTableProps<R>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [order, setOrder] = useState<Order<R> | undefined>(initialOrder);
  const { currentPage, setCurrentPage } = useUrlPagination({ paramKey: pageParamKey });

  const sortedData = useMemo(() => {
    const sortRows = order?.orderBy.sortRows;

    if (!order || !sortRows) {
      return data;
    }

    return [...data].sort((rowA, rowB) => sortRows(rowA, rowB, order.orderDirection));
  }, [data, order]);

  const pageRows = sortedData.slice(currentPage * ROWS_PER_PAGE, (currentPage + 1) * ROWS_PER_PAGE);

  const handleOrderChange = (newOrder: Order<R>) => {
    setOrder(newOrder);

    if (currentPage !== 0) {
      setCurrentPage(0);
    }
  };

  return (
    <div ref={containerRef} className="flex flex-col">
      <StatsTable data={pageRows} order={order} onOrderChange={handleOrderChange} {...otherProps} />

      <Pagination
        itemsCount={data.length}
        itemsPerPageCount={ROWS_PER_PAGE}
        paramKey={pageParamKey}
        onChange={setCurrentPage}
        scrollToRef={containerRef}
        className="[&>*:last-child]:mr-0"
      />
    </div>
  );
}
