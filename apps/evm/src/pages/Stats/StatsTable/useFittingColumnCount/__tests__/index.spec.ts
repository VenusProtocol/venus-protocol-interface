import { act, renderHook } from '@testing-library/react';

import { useFittingColumnCount } from '..';

const COLUMN_WIDTH_PX = 100;
const WIDE_COLUMN_WIDTH_PX = 150;
const SHORT_ROWS = [{ label: 'BNB' }];
const WIDE_ROWS = [{ label: 'PT-clisBNB-25JUN2026' }];
const COLUMN_COUNT = 10;

let resizeCallback: ResizeObserverCallback | undefined;

const createContainer = ({
  getTableContainerWidth,
  getRenderedColumnCount,
  getColumnWidth,
}: {
  getTableContainerWidth: () => number;
  getRenderedColumnCount: () => number;
  getColumnWidth: () => number;
}) => {
  const container = document.createElement('div');
  const tableContainer = document.createElement('div');
  const table = document.createElement('table');

  Object.defineProperty(tableContainer, 'clientWidth', { get: getTableContainerWidth });
  Object.defineProperty(table, 'scrollWidth', {
    get: () => getRenderedColumnCount() * getColumnWidth(),
  });

  tableContainer.appendChild(table);
  container.appendChild(tableContainer);

  return container;
};

const renderFittingColumnCount = (
  initialTableContainerWidth: number,
  initialRows: { label: string }[] = SHORT_ROWS,
) => {
  let tableContainerWidth = initialTableContainerWidth;
  let renderedColumnCount = COLUMN_COUNT;
  let columnWidth = initialRows === WIDE_ROWS ? WIDE_COLUMN_WIDTH_PX : COLUMN_WIDTH_PX;
  const containerRef = {
    current: createContainer({
      getTableContainerWidth: () => tableContainerWidth,
      getRenderedColumnCount: () => renderedColumnCount,
      getColumnWidth: () => columnWidth,
    }),
  };

  const { result, rerender } = renderHook(
    ({ rows }) => {
      renderedColumnCount = useFittingColumnCount({
        containerRef,
        columnCount: COLUMN_COUNT,
        rows,
      });
      return renderedColumnCount;
    },
    { initialProps: { rows: initialRows } },
  );

  const changeRows = (rows: { label: string }[]) => {
    columnWidth = rows === WIDE_ROWS ? WIDE_COLUMN_WIDTH_PX : COLUMN_WIDTH_PX;
    rerender({ rows });
  };

  const resize = (newTableContainerWidth: number) => {
    tableContainerWidth = newTableContainerWidth;
    act(() =>
      resizeCallback?.(
        [{ contentRect: { width: newTableContainerWidth } } as ResizeObserverEntry],
        {} as ResizeObserver,
      ),
    );
  };

  return { result, resize, changeRows };
};

describe('useFittingColumnCount', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: ResizeObserverCallback) {
          resizeCallback = callback;
        }

        observe = vi.fn();
        disconnect = vi.fn();
      },
    );
  });

  afterEach(() => {
    resizeCallback = undefined;
    vi.unstubAllGlobals();
  });

  it('keeps every column when the table fits', () => {
    const { result } = renderFittingColumnCount(COLUMN_COUNT * COLUMN_WIDTH_PX);

    expect(result.current).toBe(COLUMN_COUNT);
  });

  it('hides the columns that do not fit, from the right', () => {
    const { result } = renderFittingColumnCount(550);

    expect(result.current).toBe(5);
  });

  it('shows the hidden columns again when the table gets more room', () => {
    const { result, resize } = renderFittingColumnCount(550);

    resize(820);
    expect(result.current).toBe(8);

    resize(310);
    expect(result.current).toBe(3);
  });

  it('shows the hidden columns again when shorter rows are displayed', () => {
    const { result, changeRows } = renderFittingColumnCount(550, WIDE_ROWS);

    expect(result.current).toBe(3);

    changeRows(SHORT_ROWS);
    expect(result.current).toBe(5);

    changeRows(WIDE_ROWS);
    expect(result.current).toBe(3);
  });

  it('keeps the first column when nothing fits', () => {
    const { result } = renderFittingColumnCount(50);

    expect(result.current).toBe(1);
  });
});
