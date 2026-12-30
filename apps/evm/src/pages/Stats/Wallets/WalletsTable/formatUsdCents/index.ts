import { formatCentsToReadableValue } from 'utilities';

export const formatUsdCents = (cents: string) =>
  formatCentsToReadableValue({ value: Number(cents) });
