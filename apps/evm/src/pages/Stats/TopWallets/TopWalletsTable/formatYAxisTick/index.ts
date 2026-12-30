import { formatAbsoluteDollarsToReadableValue } from '../../../formatAbsoluteDollarsToReadableValue';

export const formatYAxisTick = (dollars: number) => {
  const formatted = formatAbsoluteDollarsToReadableValue(dollars);
  if (dollars < 0) {
    return `-${formatted}`;
  }
  return formatted;
};
