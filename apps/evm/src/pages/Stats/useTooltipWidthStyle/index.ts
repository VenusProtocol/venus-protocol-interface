import { useCallback, useState } from 'react';
import { getTooltipMaxWidthPx } from './getTooltipMaxWidthPx';

export interface TooltipViewBox {
  x: number;
  width: number;
}

export interface TooltipPosition {
  x?: number;
}

// Keeps the tooltip inside the screen
export const useTooltipWidthStyle = ({
  minWidthPx,
  viewBox,
  position,
}: {
  minWidthPx: number;
  viewBox?: TooltipViewBox;
  position?: TooltipPosition;
}) => {
  const [maxWidthPx, setMaxWidthPx] = useState<number>();
  // Recharts starts a tooltip wider than the plot at the left of the plot
  const tooltipLeftPx = position?.x ?? viewBox?.x;
  const plotWidthPx = viewBox?.width;

  const ref = useCallback(
    (element: HTMLDivElement | null) => {
      const chartElement = element?.closest('.recharts-wrapper');
      if (!chartElement || tooltipLeftPx === undefined || plotWidthPx === undefined) {
        return;
      }

      setMaxWidthPx(
        getTooltipMaxWidthPx({
          chartLeftPx: chartElement.getBoundingClientRect().left,
          tooltipLeftPx,
          plotWidthPx,
          screenWidthPx: document.documentElement.clientWidth,
        }),
      );
    },
    [tooltipLeftPx, plotWidthPx],
  );

  const style =
    maxWidthPx === undefined
      ? { minWidth: `${minWidthPx}px` }
      : { minWidth: `${Math.min(minWidthPx, maxWidthPx)}px`, maxWidth: `${maxWidthPx}px` };

  return { ref, style, maxWidthPx };
};
