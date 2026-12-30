import { act, renderHook } from '@testing-library/react';

import { useHasHiddenContentOnRight } from '..';

const createContainer = ({ scrollWidth }: { scrollWidth: number }) => {
  const container = document.createElement('div');
  Object.defineProperty(container, 'scrollWidth', { value: scrollWidth });
  Object.defineProperty(container, 'clientWidth', { value: 348 });
  return container;
};

const scrollTo = (container: HTMLElement, scrollLeft: number) =>
  act(() => {
    container.scrollLeft = scrollLeft;
    container.dispatchEvent(new Event('scroll'));
  });

describe('useHasHiddenContentOnRight', () => {
  it('is true until the content is scrolled to the end', () => {
    const container = createContainer({ scrollWidth: 1700 });
    const { result } = renderHook(() =>
      useHasHiddenContentOnRight({ containerRef: { current: container }, isEnabled: true }),
    );

    expect(result.current).toBe(true);

    scrollTo(container, 1000);
    expect(result.current).toBe(true);

    scrollTo(container, 1352);
    expect(result.current).toBe(false);

    scrollTo(container, 0);
    expect(result.current).toBe(true);
  });

  it('is false when all the content fits', () => {
    const { result } = renderHook(() =>
      useHasHiddenContentOnRight({
        containerRef: { current: createContainer({ scrollWidth: 348 }) },
        isEnabled: true,
      }),
    );

    expect(result.current).toBe(false);
  });

  it.each([
    [349, false],
    [372, false],
    [373, true],
  ])(
    'ignores the empty space of the last column when the content is %s px wide',
    (scrollWidth, expected) => {
      const container = createContainer({ scrollWidth });
      container.innerHTML =
        '<table><thead><tr><th>Asset</th><th style="padding-right: 24px">Debt</th></tr></thead></table>';

      const { result } = renderHook(() =>
        useHasHiddenContentOnRight({ containerRef: { current: container }, isEnabled: true }),
      );

      expect(result.current).toBe(expected);
    },
  );

  it('is false when disabled', () => {
    const { result } = renderHook(() =>
      useHasHiddenContentOnRight({
        containerRef: { current: createContainer({ scrollWidth: 1700 }) },
        isEnabled: false,
      }),
    );

    expect(result.current).toBe(false);
  });
});
