import { renderHook } from '@testing-library/react';
import type { Mock } from 'vitest';

import { useIsSmDown } from 'hooks/responsive';
import { useBarChartHeightPx } from '..';

vi.mock('hooks/responsive', () => ({
  useIsSmDown: vi.fn(),
}));

const coreLabels = Array.from({ length: 11 }, (_, index) => `T${index}`);
const labelsWithSpokeMarket = [...coreLabels.slice(1), 'USDT (Fake pool)'];

describe('useBarChartHeightPx', () => {
  beforeEach(() => {
    (useIsSmDown as Mock).mockReturnValue(false);
  });

  it.each([
    ['core markets on large screens', false, coreLabels],
    ['a spoke market on large screens', false, labelsWithSpokeMarket],
    ['core markets on small screens', true, coreLabels],
    ['a spoke market on small screens', true, labelsWithSpokeMarket],
  ])('keeps the height of a full chart while loading with %s', (_name, isSmDown, labels) => {
    (useIsSmDown as Mock).mockReturnValue(isSmDown);

    const { result, rerender } = renderHook(useBarChartHeightPx, {
      initialProps: { labels: [] as string[], isLoading: true },
    });
    const loadingHeightPx = result.current;

    rerender({ labels, isLoading: false });

    expect(result.current).toBe(loadingHeightPx);
  });

  it.each([
    [false, 2 * 28 + 40],
    [true, 2 * 36 + 40],
  ])('follows the number of labels once loaded for small screens = %s', (isSmDown, heightPx) => {
    (useIsSmDown as Mock).mockReturnValue(isSmDown);

    const { result } = renderHook(() => useBarChartHeightPx({ labels: ['BNB', 'USDT'] }));

    expect(result.current).toBe(heightPx);
  });
});
