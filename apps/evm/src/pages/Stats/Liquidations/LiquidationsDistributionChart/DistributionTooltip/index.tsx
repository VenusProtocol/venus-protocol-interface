import { chartTooltipContainerClassName } from 'components';
import { useTranslation } from 'libs/translations';
import { formatCentsToReadableValue } from 'utilities';
import { formatInteger } from '../../../formatInteger';
import {
  type TooltipPosition,
  type TooltipViewBox,
  useTooltipWidthStyle,
} from '../../../useTooltipWidthStyle';
import type { ChartDatum } from '../types';

interface TooltipPayloadItem {
  payload: ChartDatum;
}

export interface DistributionTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  viewBox?: TooltipViewBox;
  position?: TooltipPosition;
}

export const DistributionTooltip: React.FC<DistributionTooltipProps> = ({
  active,
  payload,
  viewBox,
  position,
}) => {
  const { t } = useTranslation();
  const { ref: tooltipRef, style: tooltipStyle } = useTooltipWidthStyle({
    minWidthPx: 200,
    viewBox,
    position,
  });

  if (!active || !payload || payload.length === 0) {
    return null;
  }
  const datum = payload[0].payload;

  return (
    <div className={chartTooltipContainerClassName} ref={tooltipRef} style={tooltipStyle}>
      <p className="text-b2s text-primary mb-2">{datum.symbol}</p>
      <div className="flex items-center justify-between gap-3">
        <span className="text-b2r text-secondary">
          {t('statsPage.liquidations.distributionChart.tooltip.value')}
        </span>
        <span className="text-b2s text-primary">
          {formatCentsToReadableValue({ value: datum.valueUsdCents })}
        </span>
      </div>
      <div className="flex items-center justify-between gap-3">
        <span className="text-b2r text-secondary">
          {t('statsPage.liquidations.distributionChart.tooltip.count')}
        </span>
        <span className="text-b2s text-primary">{formatInteger(datum.count)}</span>
      </div>
    </div>
  );
};
