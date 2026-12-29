import { type RefObject, useEffect, useState } from 'react';

export interface UseHasHiddenContentOnRightInput {
  containerRef: RefObject<HTMLElement | null>;
  isEnabled: boolean;
}

export const useHasHiddenContentOnRight = ({
  containerRef,
  isEnabled,
}: UseHasHiddenContentOnRightInput) => {
  const [hasHiddenContentOnRight, setHasHiddenContentOnRight] = useState(false);

  useEffect(() => {
    const container = containerRef.current;

    if (!container || !isEnabled) {
      setHasHiddenContentOnRight(false);
      return;
    }

    const update = () => {
      const { scrollWidth, clientWidth, scrollLeft } = container;

      const lastHeadCell = container.querySelector('th:last-child');
      const lastCellPaddingPx = lastHeadCell
        ? Number.parseFloat(getComputedStyle(lastHeadCell).paddingRight) || 0
        : 0;

      // Browsers can round these values, so the end of the scroll is not always exact
      const toleratedWidthPx = Math.max(lastCellPaddingPx, 1);

      setHasHiddenContentOnRight(scrollWidth - clientWidth - scrollLeft > toleratedWidthPx);
    };

    update();

    container.addEventListener('scroll', update, { passive: true });

    const resizeObserver = new ResizeObserver(update);
    resizeObserver.observe(container);
    for (const child of container.children) {
      resizeObserver.observe(child);
    }

    return () => {
      container.removeEventListener('scroll', update);
      resizeObserver.disconnect();
    };
  }, [containerRef, isEnabled]);

  return hasHiddenContentOnRight;
};
