import { type RefObject, useEffect, useLayoutEffect, useRef, useState } from 'react';

export interface UseFittingColumnCountInput {
  containerRef: RefObject<HTMLElement | null>;
  columnCount: number;
}

export const useFittingColumnCount = ({
  containerRef,
  columnCount,
}: UseFittingColumnCountInput) => {
  const [fittingColumnCount, setFittingColumnCount] = useState(columnCount);
  const [, setContainerWidth] = useState(0);
  const measuredRef = useRef({ tableContainerWidth: 0, columnCount });

  useEffect(() => {
    const container = containerRef.current;

    if (!container || typeof ResizeObserver === 'undefined') {
      return;
    }

    const resizeObserver = new ResizeObserver(([entry]) =>
      setContainerWidth(entry.contentRect.width),
    );
    resizeObserver.observe(container);

    return () => resizeObserver.disconnect();
  }, [containerRef]);

  useLayoutEffect(() => {
    const table = containerRef.current?.querySelector('table');
    const tableContainer = table?.parentElement;

    if (!table || !tableContainer) {
      return;
    }

    const tableContainerWidth = tableContainer.clientWidth;
    const measured = measuredRef.current;
    const hasMoreRoom =
      tableContainerWidth > measured.tableContainerWidth || columnCount !== measured.columnCount;

    measuredRef.current = { tableContainerWidth, columnCount };

    if (hasMoreRoom && fittingColumnCount !== columnCount) {
      setFittingColumnCount(columnCount);
      return;
    }

    if (table.scrollWidth > tableContainerWidth && fittingColumnCount > 1) {
      setFittingColumnCount(fittingColumnCount - 1);
    }
  });

  return Math.min(fittingColumnCount, columnCount);
};
