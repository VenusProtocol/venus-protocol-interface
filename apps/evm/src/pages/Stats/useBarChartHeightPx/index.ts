import { useIsSmDown } from 'hooks/responsive';
import { BAR_ROW_HEIGHT_PX, WRAPPED_BAR_ROW_HEIGHT_PX, X_AXIS_HEIGHT_PX } from '../constants';
import { splitMarketLabel } from '../splitMarketLabel';

export const useBarChartHeightPx = (labels: string[]) => {
  const isSmDown = useIsSmDown();
  const hasWrappedLabel = labels.some(
    label => splitMarketLabel({ label, isWrapped: isSmDown }).length > 1,
  );
  const rowHeightPx = hasWrappedLabel ? WRAPPED_BAR_ROW_HEIGHT_PX : BAR_ROW_HEIGHT_PX;

  return labels.length * rowHeightPx + X_AXIS_HEIGHT_PX;
};
