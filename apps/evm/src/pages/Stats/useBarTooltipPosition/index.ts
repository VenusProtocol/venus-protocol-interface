import { useIsSmDown } from 'hooks/responsive';

const PHONE_TOOLTIP_POSITION = { x: 0 };

// On phones the bar labels take most of the width, so start the tooltip at the left of the chart
export const useBarTooltipPosition = () => (useIsSmDown() ? PHONE_TOOLTIP_POSITION : undefined);
