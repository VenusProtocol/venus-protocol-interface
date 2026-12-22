import { chartTooltipContainerClassName } from 'components';
import { useTranslation } from 'libs/translations';
import { formatAbsoluteDollarsToReadableValue } from '../../formatAbsoluteDollarsToReadableValue';
import { formatTooltipDate } from '../../formatTooltipDate';
import { type TooltipViewBox, useTooltipWidthStyle } from '../../useTooltipWidthStyle';
import type { ChartDatum } from '../types';

interface TooltipPayloadItem {
  value: number;
  payload: ChartDatum;
}

export interface LiquidityTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  liquidityLabel: string;
  viewBox?: TooltipViewBox;
}

export const LiquidityTooltip: React.FC<LiquidityTooltipProps> = ({
  active,
  payload,
  liquidityLabel,
  viewBox,
}) => {
  const { language } = useTranslation();
  const { ref: tooltipRef, style: tooltipStyle } = useTooltipWidthStyle({
    minWidthPx: 200,
    viewBox,
  });

  if (!active || !payload || payload.length === 0) {
    return null;
  }
  const datum = payload[0].payload;

  return (
    <div className={chartTooltipContainerClassName} ref={tooltipRef} style={tooltipStyle}>
      <div className="flex items-center justify-between gap-3 mb-2 pb-2 border-b border-subtle">
        <span className="text-b2r text-secondary">
          {formatTooltipDate({ timestampMs: datum.timestamp, languageTag: language.bcp47Tag })}
        </span>
      </div>
      <div className="flex items-center justify-between gap-3">
        <span className="text-b2r text-secondary">{liquidityLabel}</span>
        <span className="text-b2s text-primary">
          {formatAbsoluteDollarsToReadableValue(datum.liquidity)}
        </span>
      </div>
    </div>
  );
};
