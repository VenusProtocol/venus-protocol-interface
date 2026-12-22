import { chartTooltipContainerClassName } from 'components';
import { useTranslation } from 'libs/translations';
import { formatDayWithYear } from '../../formatDayWithYear';
import { formatDollarsToReadableValue } from '../../formatDollarsToReadableValue';
import { type TooltipViewBox, useTooltipWidthStyle } from '../../useTooltipWidthStyle';
import { KIND_TRANSLATION_KEY } from '../constants';
import { isTxKind } from '../isTxKind';

interface TooltipPayloadItem {
  dataKey: unknown;
  value: number;
  color: string;
}

export interface TransactionsVolumeTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
  viewBox?: TooltipViewBox;
}

export const TransactionsVolumeTooltip: React.FC<TransactionsVolumeTooltipProps> = ({
  active,
  payload,
  label,
  viewBox,
}) => {
  const { t, language } = useTranslation();
  const { ref: tooltipRef, style: tooltipStyle } = useTooltipWidthStyle({
    minWidthPx: 160,
    viewBox,
  });

  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const total = payload.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className={chartTooltipContainerClassName} ref={tooltipRef} style={tooltipStyle}>
      <p className="text-b2s text-secondary mb-2">
        {label && formatDayWithYear({ day: label, languageTag: language.bcp47Tag })}
      </p>

      {[...payload].reverse().map(item => {
        if (!isTxKind(item.dataKey)) {
          return null;
        }
        return (
          <div key={item.dataKey} className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span
                className="inline-block w-2 h-2 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              <span className="text-b2r text-secondary">
                {t(KIND_TRANSLATION_KEY[item.dataKey])}
              </span>
            </div>
            <span className="text-b2s text-primary">
              {formatDollarsToReadableValue(item.value)}
            </span>
          </div>
        );
      })}

      <div className="flex items-center justify-between pt-2 mt-2 border-t border-subtle">
        <span className="text-b2s text-secondary">
          {t('statsPage.transactionsVolume.tooltipTotal')}
        </span>
        <span className="text-b1s text-primary">{formatDollarsToReadableValue(total)}</span>
      </div>
    </div>
  );
};
