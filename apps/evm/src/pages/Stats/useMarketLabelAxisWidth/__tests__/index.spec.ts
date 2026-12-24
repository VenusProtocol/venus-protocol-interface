import type { Mock } from 'vitest';

import { useIsSmDown } from 'hooks/responsive';
import { renderHook } from 'testUtils/render';
import { useMarketLabelAxisWidth } from '..';

vi.mock('hooks/responsive', () => ({
  useIsSmDown: vi.fn(),
}));

describe('useMarketLabelAxisWidth', () => {
  it.each([
    [false, 7 * 'QQQB (bStock index)'.length + 14],
    [true, 7 * '(bStock index)'.length + 14],
  ])('fits the longest label line for small screens = %s', (isSmDown, expectedWidthPx) => {
    (useIsSmDown as Mock).mockReturnValue(isSmDown);

    const { result } = renderHook(() => useMarketLabelAxisWidth(['XVS', 'QQQB (bStock index)']));

    expect(result.current).toBe(expectedWidthPx);
  });
});
