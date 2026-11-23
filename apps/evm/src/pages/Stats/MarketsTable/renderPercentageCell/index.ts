import { PLACEHOLDER_KEY } from 'constants/placeholders';
import { formatPercentageToReadableValue } from 'utilities';

export const renderPercentageCell = (fraction: number | null) => {
  if (fraction === null) {
    return PLACEHOLDER_KEY;
  }
  return formatPercentageToReadableValue(fraction * 100);
};
