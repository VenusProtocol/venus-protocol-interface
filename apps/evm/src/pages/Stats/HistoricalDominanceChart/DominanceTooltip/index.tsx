import { cn } from '@venusprotocol/ui';
import { chartTooltipContainerClassName } from 'components';
import { useTranslation } from 'libs/translations';
import { formatPercentageToReadableValue } from 'utilities';
import { formatTooltipDate } from '../../formatTooltipDate';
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
  const { language } = useTranslation();

  if (!active || !payload || payload.length === 0) {
    return null;
  }
  const datum = payload[0].payload;

  return (
    <div className={cn(chartTooltipContainerClassName, 'min-w-[200px]')}>
      <div className="flex items-center justify-between gap-3 mb-2 pb-2 border-b border-subtle">
        <span className="text-b2r text-secondary">
          {formatTooltipDate({ timestampMs: datum.timestamp, languageTag: language.bcp47Tag })}
        </span>
      </div>
      <div className="flex items-center justify-between gap-3">
        <span className="text-b2r text-secondary">{ratioLabel}</span>
        <span className="text-b2s text-primary">
          {formatPercentageToReadableValue(datum.ratio * 100)}
        </span>
      </div>
    </div>
  );
};
