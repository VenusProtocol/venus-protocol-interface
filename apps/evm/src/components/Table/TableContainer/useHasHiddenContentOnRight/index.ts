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

      // Browsers can round these values, so the end of the scroll is not always exact
      setHasHiddenContentOnRight(scrollWidth - clientWidth - scrollLeft > 1);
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
