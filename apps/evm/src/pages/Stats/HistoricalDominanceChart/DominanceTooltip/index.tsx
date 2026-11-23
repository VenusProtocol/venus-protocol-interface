import { cn } from '@venusprotocol/ui';
import { chartTooltipContainerClassName } from 'components';
import { formatTooltipDate } from '../../formatTooltipDate';
import { formatRatioPercent } from '../formatRatioPercent';
import type { ChartDatum } from '../types';

interface TooltipPayloadItem {
  value: number;
  payload: ChartDatum;
}

export interface DominanceTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  ratioLabel: string;
}

export const DominanceTooltip: React.FC<DominanceTooltipProps> = ({
  active,
  payload,
  ratioLabel,
}) => {
  if (!active || !payload || payload.length === 0) {
    return null;
  }
  const datum = payload[0].payload;

  return (
    <div className={cn(chartTooltipContainerClassName, 'min-w-[200px]')}>
      <div className="flex items-center justify-between gap-3 mb-2 pb-2 border-b border-subtle">
        <span className="text-b2r text-secondary">{formatTooltipDate(datum.timestamp)}</span>
      </div>
      <div className="flex items-center justify-between gap-3">
        <span className="text-b2r text-secondary">{ratioLabel}</span>
        <span className="text-b2s text-primary">{formatRatioPercent(datum.ratio)}</span>
      </div>
    </div>
  );
};
