import { cn } from '@venusprotocol/ui';
import { chartTooltipContainerClassName } from 'components';
import { useTranslation } from 'libs/translations';
import { formatCentsToReadableValue } from 'utilities';
import { formatInteger } from '../../../formatInteger';
import type { ChartDatum } from '../types';

interface TooltipPayloadItem {
  payload: ChartDatum;
}

export interface DistributionTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
}

export const DistributionTooltip: React.FC<DistributionTooltipProps> = ({ active, payload }) => {
  const { t } = useTranslation();

  if (!active || !payload || payload.length === 0) {
    return null;
  }
  const datum = payload[0].payload;

  return (
    <div className={cn(chartTooltipContainerClassName, 'min-w-[200px]')}>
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
