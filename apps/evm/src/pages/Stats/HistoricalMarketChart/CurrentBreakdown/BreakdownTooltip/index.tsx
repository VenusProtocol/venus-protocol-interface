import { ChartTooltipContent } from 'components';
import { formatAbsoluteDollarsToReadableValue } from '../../../formatAbsoluteDollarsToReadableValue';
import type { BreakdownDatum } from '../../types';

export interface BreakdownTooltipProps {
  active?: boolean;
  payload?: { payload: BreakdownDatum }[];
}

export const BreakdownTooltip: React.FC<BreakdownTooltipProps> = ({ active, payload }) => {
  const datum = payload?.[0]?.payload;

  if (!active || !datum) {
    return null;
  }

  return (
    <ChartTooltipContent
      items={[
        { label: datum.label, value: formatAbsoluteDollarsToReadableValue(datum.valueDollars) },
      ]}
    />
  );
};
