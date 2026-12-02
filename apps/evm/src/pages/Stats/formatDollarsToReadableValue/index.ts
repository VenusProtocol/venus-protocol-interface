import { formatCentsToReadableValue } from 'utilities';

export const formatDollarsToReadableValue = (dollars: number) =>
  formatCentsToReadableValue({ value: Math.round(dollars * 100) });
