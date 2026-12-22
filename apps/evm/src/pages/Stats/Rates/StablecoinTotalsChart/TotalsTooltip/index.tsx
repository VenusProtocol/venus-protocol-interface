import { theme } from '@venusprotocol/ui';
import { chartTooltipContainerClassName } from 'components';
import { useTranslation } from 'libs/translations';
import { formatCentsToReadableValue } from 'utilities';
import { formatTooltipDate } from '../../../formatTooltipDate';
import { type TooltipViewBox, useTooltipWidthStyle } from '../../../useTooltipWidthStyle';
import type { ChartDatum } from '../types';

interface TooltipPayloadItem {
  payload: ChartDatum;
}

export interface TotalsTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  viewBox?: TooltipViewBox;
}

export const TotalsTooltip: React.FC<TotalsTooltipProps> = ({ active, payload, viewBox }) => {
  const { t, language } = useTranslation();
  const { ref: tooltipRef, style: tooltipStyle } = useTooltipWidthStyle({
    minWidthPx: 240,
    viewBox,
  });

  if (!active || !payload || payload.length === 0) {
    return null;
  }
  const datum = payload[0].payload;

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
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span
            className="inline-block w-2 h-2 rounded-full shrink-0"
            style={{ backgroundColor: theme.colors.blue }}
          />
          <span className="text-b2r text-secondary">{t('statsPage.rates.totals.supplyLabel')}</span>
        </div>
        <span className="text-b2s text-primary">
          {formatCentsToReadableValue({ value: datum.totalSupplyUsdCents })}
        </span>
      </div>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span
            className="inline-block w-2 h-2 rounded-full shrink-0"
            style={{ backgroundColor: theme.colors.red }}
          />
          <span className="text-b2r text-secondary">{t('statsPage.rates.totals.borrowLabel')}</span>
        </div>
        <span className="text-b2s text-primary">
          {formatCentsToReadableValue({ value: datum.totalBorrowsUsdCents })}
        </span>
      </div>
    </div>
  );
};
