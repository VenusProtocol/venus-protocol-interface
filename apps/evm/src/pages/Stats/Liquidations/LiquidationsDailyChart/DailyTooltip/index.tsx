import { chartTooltipContainerClassName } from 'components';
import { useTranslation } from 'libs/translations';
import { formatCentsToReadableValue } from 'utilities';
import { formatDayWithYear } from '../../../formatDayWithYear';
import { formatInteger } from '../../../formatInteger';
import { type TooltipViewBox, useTooltipWidthStyle } from '../../../useTooltipWidthStyle';
import { formatPeriod } from '../formatPeriod';
import type { ChartDatum } from '../types';

interface TooltipPayloadItem {
  payload: ChartDatum;
}

export interface DailyTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  viewBox?: TooltipViewBox;
  withTime?: boolean;
}

export const DailyTooltip: React.FC<DailyTooltipProps> = ({
  active,
  payload,
  viewBox,
  withTime = false,
}) => {
  const { t, language } = useTranslation();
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
      <p className="text-b2s text-secondary mb-2">
        {withTime
          ? formatPeriod({ startsAt: datum.day, languageTag: language.bcp47Tag })
          : formatDayWithYear({ day: datum.day, languageTag: language.bcp47Tag })}
      </p>
      <div className="flex items-center justify-between gap-3">
        <span className="text-b2r text-secondary">
          {t('statsPage.liquidations.dailyChart.tooltip.count')}
        </span>
        <span className="text-b2s text-primary">{formatInteger(datum.count)}</span>
      </div>
      <div className="flex items-center justify-between gap-3">
        <span className="text-b2r text-secondary">
          {t('statsPage.liquidations.dailyChart.tooltip.debtRepaid')}
        </span>
        <span className="text-b2s text-primary">
          {formatCentsToReadableValue({ value: datum.debtRepaidUsdCents })}
        </span>
      </div>
      <div className="flex items-center justify-between gap-3">
        <span className="text-b2r text-secondary">
          {t('statsPage.liquidations.dailyChart.tooltip.collateralSeized')}
        </span>
        <span className="text-b2s text-primary">
          {formatCentsToReadableValue({ value: datum.collateralSeizedUsdCents })}
        </span>
      </div>
      <div className="flex items-center justify-between gap-3">
        <span className="text-b2r text-secondary">
          {t('statsPage.liquidations.dailyChart.tooltip.activeLiquidators')}
        </span>
        <span className="text-b2s text-primary">{formatInteger(datum.activeLiquidators)}</span>
      </div>
    </div>
  );
};
