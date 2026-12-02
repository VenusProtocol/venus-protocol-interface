import { chartTooltipContainerClassName } from 'components';
import { useTranslation } from 'libs/translations';
import { convertDecimalToPercentage, formatPercentageToReadableValue } from 'utilities';
import { formatTooltipDate } from '../../../formatTooltipDate';
import { type TooltipViewBox, useTooltipWidthStyle } from '../../../useTooltipWidthStyle';
import type { ChartDatum } from '../types';

interface TooltipPayloadItem {
  dataKey: unknown;
  value: number;
  color: string;
  payload: ChartDatum;
}

export interface DominanceTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  getMarketLabel: (marketAddress: string) => string;
  viewBox?: TooltipViewBox;
}

export const DominanceTooltip: React.FC<DominanceTooltipProps> = ({
  active,
  payload,
  getMarketLabel,
  viewBox,
}) => {
  const { language } = useTranslation();
  const { ref: tooltipRef, style: tooltipStyle } = useTooltipWidthStyle({
    minWidthPx: 240,
    viewBox,
  });

  if (!active || !payload || payload.length === 0) {
    return null;
  }
  const datum = payload[0].payload;

  const breakdown = payload
    .map(item => {
      if (typeof item.dataKey !== 'string' || item.value === 0) {
        return null;
      }
      return { key: item.dataKey, value: item.value, color: item.color };
    })
    .filter((item): item is { key: string; value: number; color: string } => !!item)
    .sort((itemA, itemB) => itemB.value - itemA.value);

  return (
    <div className={chartTooltipContainerClassName} ref={tooltipRef} style={tooltipStyle}>
      <div className="mb-2 pb-2 border-b border-subtle">
        <span className="text-b2r text-secondary">
          {formatTooltipDate({
            timestampMs: datum.timestamp,
            languageTag: language.bcp47Tag,
            withTime: true,
          })}
        </span>
      </div>

      {breakdown.map(item => (
        <div key={item.key} className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="inline-block w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: item.color }}
            />
            <span className="text-b2r text-secondary truncate">{getMarketLabel(item.key)}</span>
          </div>
          <span className="text-b2s text-primary whitespace-nowrap">
            {formatPercentageToReadableValue(convertDecimalToPercentage(item.value))}
          </span>
        </div>
      ))}
    </div>
  );
};
