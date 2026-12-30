import { chartTooltipContainerClassName } from 'components';
import { useTranslation } from 'libs/translations';
import { truncateAddress } from 'utilities';
import { formatAbsoluteDollarsToReadableValue } from '../../../formatAbsoluteDollarsToReadableValue';
import { type TooltipViewBox, useTooltipWidthStyle } from '../../../useTooltipWidthStyle';
import { parseSeriesKey } from '../parseSeriesKey';
import type { ChartDatum, MarketMeta } from '../types';

interface TooltipPayloadItem {
  dataKey: unknown;
  value: number;
  color: string;
  payload: ChartDatum;
}

interface BreakdownItem {
  marketAddress: string;
  side: 'supply' | 'borrow';
  absValue: number;
  color: string;
}

export interface TopWalletsTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  marketMetaByAddress: Record<string, MarketMeta>;
  viewBox?: TooltipViewBox;
}

export const TopWalletsTooltip: React.FC<TopWalletsTooltipProps> = ({
  active,
  payload,
  marketMetaByAddress,
  viewBox,
}) => {
  const { t } = useTranslation();
  const { ref: tooltipRef, style: tooltipStyle } = useTooltipWidthStyle({
    minWidthPx: 240,
    viewBox,
  });

  if (!active || !payload || payload.length === 0) {
    return null;
  }
  const datum = payload[0].payload;

  const breakdown: BreakdownItem[] = [];
  for (const item of payload) {
    if (typeof item.dataKey !== 'string') {
      continue;
    }
    const parsed = parseSeriesKey(item.dataKey);
    if (!parsed || item.value === 0) {
      continue;
    }
    breakdown.push({
      marketAddress: parsed.marketAddress,
      side: parsed.side,
      absValue: Math.abs(item.value),
      color: item.color,
    });
  }
  breakdown.sort((a, b) => b.absValue - a.absValue);

  const sideLabel = (side: 'supply' | 'borrow') =>
    side === 'supply'
      ? t('statsPage.topWallets.tooltip.supply')
      : t('statsPage.topWallets.tooltip.borrow');

  return (
    <div className={chartTooltipContainerClassName} ref={tooltipRef} style={tooltipStyle}>
      <div className="flex items-center justify-between gap-3 mb-2">
        <span className="text-b2s text-primary font-mono">{datum.shortAddress}</span>
      </div>

      <div className="flex items-center justify-between gap-3 mb-1">
        <span className="text-b2r text-secondary">{t('statsPage.topWallets.tooltip.supply')}</span>
        <span className="text-b2s text-primary">
          {formatAbsoluteDollarsToReadableValue(datum.supplyTotal)}
        </span>
      </div>
      <div className="flex items-center justify-between gap-3 mb-2 pb-2 border-b border-subtle">
        <span className="text-b2r text-secondary">{t('statsPage.topWallets.tooltip.borrow')}</span>
        <span className="text-b2s text-primary">
          {formatAbsoluteDollarsToReadableValue(datum.borrowTotal)}
        </span>
      </div>

      {breakdown.map(item => {
        const meta = marketMetaByAddress[item.marketAddress];
        const label = meta?.symbol ?? truncateAddress(item.marketAddress);
        return (
          <div
            key={`${item.side}:${item.marketAddress}`}
            className="flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="inline-block w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: item.color }}
              />
              <span className="text-b2r text-secondary truncate">
                {label} <span className="text-secondary/70">({sideLabel(item.side)})</span>
              </span>
            </div>
            <span className="text-b2s text-primary whitespace-nowrap">
              {formatAbsoluteDollarsToReadableValue(item.absValue)}
            </span>
          </div>
        );
      })}
    </div>
  );
};
