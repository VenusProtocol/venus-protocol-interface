import { PLACEHOLDER_KEY } from 'constants/placeholders';
import { formatCentsToReadableValue } from 'utilities';

export const renderUsdCell = (cents: string | null) => {
  if (cents === null) {
    return PLACEHOLDER_KEY;
  }
  return formatCentsToReadableValue({ value: cents });
};
