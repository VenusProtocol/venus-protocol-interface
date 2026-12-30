import { formatCentsToReadableValue } from 'utilities';

export const formatAbsoluteDollarsToReadableValue = (dollars: number) =>
  formatCentsToReadableValue({ value: Math.round(Math.abs(dollars) * 100) });
