import { act, renderHook } from '@testing-library/react';

import { useFittingColumnCount } from '..';

const COLUMN_WIDTH_PX = 100;
const COLUMN_COUNT = 10;

let resizeCallback: ResizeObserverCallback | undefined;

const createContainer = ({
  getTableContainerWidth,
  getRenderedColumnCount,
}: {
  getTableContainerWidth: () => number;
  getRenderedColumnCount: () => number;
}) => {
  const container = document.createElement('div');
  const tableContainer = document.createElement('div');
  const table = document.createElement('table');

  Object.defineProperty(tableContainer, 'clientWidth', { get: getTableContainerWidth });
  Object.defineProperty(table, 'scrollWidth', {
    get: () => getRenderedColumnCount() * COLUMN_WIDTH_PX,
  });

  tableContainer.appendChild(table);
  container.appendChild(tableContainer);

  return container;
};

const renderFittingColumnCount = (initialTableContainerWidth: number) => {
  let tableContainerWidth = initialTableContainerWidth;
  let renderedColumnCount = COLUMN_COUNT;
  const containerRef = {
    current: createContainer({
      getTableContainerWidth: () => tableContainerWidth,
      getRenderedColumnCount: () => renderedColumnCount,
    }),
  };

  const { result } = renderHook(() => {
    renderedColumnCount = useFittingColumnCount({ containerRef, columnCount: COLUMN_COUNT });
    return renderedColumnCount;
  });

  const resize = (newTableContainerWidth: number) => {
    tableContainerWidth = newTableContainerWidth;
    act(() =>
      resizeCallback?.(
        [{ contentRect: { width: newTableContainerWidth } } as ResizeObserverEntry],
        {} as ResizeObserver,
      ),
    );
  };

  return { result, resize };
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

  it('keeps the first column when nothing fits', () => {
    const { result } = renderFittingColumnCount(50);

    expect(result.current).toBe(1);
  });
});
