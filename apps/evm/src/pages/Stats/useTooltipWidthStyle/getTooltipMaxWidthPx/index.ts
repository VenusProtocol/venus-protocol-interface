const SCREEN_MARGIN_PX = 16;

export const getTooltipMaxWidthPx = ({
  chartLeftPx,
  tooltipLeftPx,
  plotWidthPx,
  screenWidthPx,
}: {
  chartLeftPx: number;
  tooltipLeftPx: number;
  plotWidthPx: number;
  screenWidthPx: number;
}) => Math.max(screenWidthPx - chartLeftPx - tooltipLeftPx - SCREEN_MARGIN_PX, plotWidthPx);
