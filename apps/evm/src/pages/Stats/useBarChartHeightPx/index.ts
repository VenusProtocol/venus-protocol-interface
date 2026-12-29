import { useIsSmDown } from 'hooks/responsive';
import {
  BAR_ROW_HEIGHT_PX,
  TOP_ASSET_COUNT,
  WRAPPED_BAR_ROW_HEIGHT_PX,
  X_AXIS_HEIGHT_PX,
} from '../constants';
import { splitMarketLabel } from '../splitMarketLabel';

// The top assets and one row for the others
const LOADING_ROW_COUNT = TOP_ASSET_COUNT + 1;

export interface UseBarChartHeightPxInput {
  labels: string[];
  isLoading?: boolean;
}

export const useBarChartHeightPx = ({ labels, isLoading = false }: UseBarChartHeightPxInput) => {
  const isSmDown = useIsSmDown();
  const hasWrappedLabel = labels.some(
    label => splitMarketLabel({ label, isWrapped: isSmDown }).length > 1,
  );
  const rowHeightPx = hasWrappedLabel ? WRAPPED_BAR_ROW_HEIGHT_PX : BAR_ROW_HEIGHT_PX;

  const rowCount = isLoading ? LOADING_ROW_COUNT : labels.length;

  return rowCount * rowHeightPx + X_AXIS_HEIGHT_PX;
};
