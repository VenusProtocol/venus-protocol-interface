import { cn } from '@venusprotocol/ui';
import { chartTooltipContainerClassName } from 'components';
import { useTranslation } from 'libs/translations';
import { formatCentsToReadableValue } from 'utilities';
import { formatDayWithYear } from '../formatDayWithYear';
import type { ChartDatum } from '../types';

interface TooltipPayloadItem {
  payload: ChartDatum;
}

export interface DailyTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
}

export const DailyTooltip: React.FC<DailyTooltipProps> = ({ active, payload }) => {
  const { t } = useTranslation();

  if (!active || !payload || payload.length === 0) {
    return null;
  }
  const datum = payload[0].payload;

  return (
    <div className={cn(chartTooltipContainerClassName, 'min-w-[200px]')}>
      <p className="text-b2s text-secondary mb-2">{formatDayWithYear(datum.day)}</p>
      <div className="flex items-center justify-between gap-3">
        <span className="text-b2r text-secondary">
          {t('statsPage.liquidations.dailyChart.tooltip.count')}
        </span>
        <span className="text-b2s text-primary">{datum.count}</span>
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
        <span className="text-b2s text-primary">{datum.activeLiquidators}</span>
      </div>
    </div>
  );
};
