import { renderHook } from '@testing-library/react';

import { useBarChartHeightPx } from '..';

describe('useBarChartHeightPx', () => {
  it('keeps the height of a full chart while loading', () => {
    const { result, rerender } = renderHook(useBarChartHeightPx, {
      initialProps: { labels: [] as string[], isLoading: true },
    });
    const loadingHeightPx = result.current;

    rerender({ labels: Array.from({ length: 11 }, (_, index) => `T${index}`), isLoading: false });

    expect(result.current).toBe(loadingHeightPx);
  });

  it('follows the number of labels once loaded', () => {
    const { result } = renderHook(() => useBarChartHeightPx({ labels: ['BNB', 'USDT'] }));

    expect(result.current).toBe(2 * 28 + 40);
  });
});
