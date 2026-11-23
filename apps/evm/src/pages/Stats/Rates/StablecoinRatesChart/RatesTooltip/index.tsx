import { cn, theme } from '@venusprotocol/ui';
import { chartTooltipContainerClassName } from 'components';
import { useTranslation } from 'libs/translations';
import { formatPercentageToReadableValue } from 'utilities';
import { formatTooltipDate } from '../../../formatTooltipDate';
import type { ChartDatum } from '../types';

interface TooltipPayloadItem {
  payload: ChartDatum;
}

export interface RatesTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
}

export const RatesTooltip: React.FC<RatesTooltipProps> = ({ active, payload }) => {
  const { t, language } = useTranslation();

  if (!active || !payload || payload.length === 0) {
    return null;
  }
  const datum = payload[0].payload;

  return (
    <div className={cn(chartTooltipContainerClassName, 'min-w-55')}>
      <div className="mb-2 pb-2 border-b border-subtle">
        <span className="text-b2r text-secondary">
          {formatTooltipDate({ timestampMs: datum.timestamp, languageTag: language.bcp47Tag })}
        </span>
      </div>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span
            className="inline-block w-2 h-2 rounded-full shrink-0"
            style={{ backgroundColor: theme.colors.blue }}
          />
          <span className="text-b2r text-secondary">
            {t('statsPage.rates.stablecoinRates.supplyLabel')}
          </span>
        </div>
        <span className="text-b2s text-primary">
          {formatPercentageToReadableValue(datum.supplyApyPercentage)}
        </span>
      </div>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span
            className="inline-block w-2 h-2 rounded-full shrink-0"
            style={{ backgroundColor: theme.colors.red }}
          />
          <span className="text-b2r text-secondary">
            {t('statsPage.rates.stablecoinRates.borrowLabel')}
          </span>
        </div>
        <span className="text-b2s text-primary">
          {formatPercentageToReadableValue(datum.borrowApyPercentage)}
        </span>
      </div>
    </div>
  );
};
