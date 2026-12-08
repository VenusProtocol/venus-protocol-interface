import type { Mock } from 'vitest';

import { useIsSmDown } from 'hooks/responsive';
import { renderHook } from 'testUtils/render';
import { useMarketLabelAxisWidth } from '..';

vi.mock('hooks/responsive', () => ({
  useIsSmDown: vi.fn(),
}));

describe('useMarketLabelAxisWidth', () => {
  it.each([
    [false, 192],
    [true, 128],
  ])('returns a width for small screens = %s', (isSmDown, expectedWidthPx) => {
    (useIsSmDown as Mock).mockReturnValue(isSmDown);

    const { result } = renderHook(() => useMarketLabelAxisWidth());

    expect(result.current).toBe(expectedWidthPx);
  });
});
