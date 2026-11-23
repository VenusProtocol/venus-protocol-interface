import { cn } from '@venusprotocol/ui';
import { chartTooltipContainerClassName } from 'components';
import { useTranslation } from 'libs/translations';
import { formatAbsoluteDollarsToReadableValue } from '../../formatAbsoluteDollarsToReadableValue';
import { formatTooltipDate } from '../../formatTooltipDate';
import { OTHERS_KEY } from '../constants';
import type { ChartDatum, MarketMeta } from '../types';

interface TooltipPayloadItem {
  dataKey: unknown;
  value: number;
  color: string;
  payload: ChartDatum;
}

export interface HistoricalTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  marketMetaByAddress: Record<string, MarketMeta>;
  othersLabel: string;
}

export const HistoricalTooltip: React.FC<HistoricalTooltipProps> = ({
  active,
  payload,
  marketMetaByAddress,
  othersLabel,
}) => {
  const { language } = useTranslation();

  if (!active || !payload || payload.length === 0) {
    return null;
  }
  const datum = payload[0].payload;

  const breakdown = payload
    .map(item => {
      if (typeof item.dataKey !== 'string') {
        return null;
      }
      if (item.value === 0) {
        return null;
      }
      return {
        key: item.dataKey,
        value: item.value,
        color: item.color,
      };
    })
    .filter((item): item is { key: string; value: number; color: string } => !!item)
    .sort((itemA, itemB) => itemB.value - itemA.value);

  return (
    <div className={cn(chartTooltipContainerClassName, 'min-w-[240px]')}>
      <div className="flex items-center justify-between gap-3 mb-2 pb-2 border-b border-subtle">
        <span className="text-b2r text-secondary">
          {formatTooltipDate({ timestampMs: datum.timestamp, languageTag: language.bcp47Tag })}
        </span>
        <span className="text-b2s text-primary">
          {formatAbsoluteDollarsToReadableValue(datum.total)}
        </span>
      </div>

      {breakdown.map(item => {
        const label =
          item.key === OTHERS_KEY
            ? othersLabel
            : marketMetaByAddress[item.key]?.symbol ?? item.key.slice(0, 8);
        return (
          <div key={item.key} className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="inline-block w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: item.color }}
              />
              <span className="text-b2r text-secondary truncate">{label}</span>
            </div>
            <span className="text-b2s text-primary whitespace-nowrap">
              {formatAbsoluteDollarsToReadableValue(item.value)}
            </span>
          </div>
        );
      })}
    </div>
  );
};
