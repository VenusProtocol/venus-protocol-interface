import { cn } from '@venusprotocol/ui';
import { type ComponentPropsWithoutRef, useRef } from 'react';

import { useHasHiddenContentOnRight } from './useHasHiddenContentOnRight';

export interface TableContainerProps extends ComponentPropsWithoutRef<'div'> {
  showScrollFade?: boolean;
}

export function TableContainer({
  className,
  showScrollFade = false,
  ...otherProps
}: TableContainerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const hasHiddenContentOnRight = useHasHiddenContentOnRight({
    containerRef,
    isEnabled: showScrollFade,
  });

  return (
    <div
      ref={containerRef}
      className={cn(
        'relative w-full overflow-auto',
        hasHiddenContentOnRight && 'mask-r-from-[calc(100%-4rem)]',
        className,
      )}
      {...otherProps}
    />
  );
}
