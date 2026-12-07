import type { Mock } from 'vitest';

import { useIsSmDown } from 'hooks/responsive';
import { renderHook } from 'testUtils/render';
import { useBarTooltipPosition } from '..';

vi.mock('hooks/responsive', () => ({
  useIsSmDown: vi.fn(),
}));

describe('useBarTooltipPosition', () => {
  it.each([
    [false, undefined],
    [true, { x: 0 }],
  ])('returns a position for small screens = %s', (isSmDown, expectedPosition) => {
    (useIsSmDown as Mock).mockReturnValue(isSmDown);

    const { result } = renderHook(() => useBarTooltipPosition());

    expect(result.current).toEqual(expectedPosition);
  });
});
