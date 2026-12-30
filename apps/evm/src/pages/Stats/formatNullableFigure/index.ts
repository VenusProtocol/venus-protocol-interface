import { PLACEHOLDER_KEY } from 'constants/placeholders';
import { formatCentsToReadableValue } from 'utilities';
import { formatInteger } from '../formatInteger';

export const formatNullableUsdCents = (usdCents?: string | null) =>
  usdCents === undefined || usdCents === null
    ? PLACEHOLDER_KEY
    : formatCentsToReadableValue({ value: usdCents });

export const formatNullableCount = (count?: number | null) =>
  count === undefined || count === null ? PLACEHOLDER_KEY : formatInteger(String(count));
