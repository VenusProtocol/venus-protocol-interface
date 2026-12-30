import { chartTooltipContainerClassName } from 'components';
import { useTranslation } from 'libs/translations';
import { formatAbsoluteDollarsToReadableValue } from '../../formatAbsoluteDollarsToReadableValue';
import { formatTooltipDate } from '../../formatTooltipDate';
import { type TooltipViewBox, useTooltipWidthStyle } from '../../useTooltipWidthStyle';
import { MAX_TOOLTIP_ROWS_PER_COLUMN, OTHERS_KEY, TOTAL_KEY } from '../constants';
import type { ChartDatum } from '../types';

const MIN_TOOLTIP_WIDTH_PX = 240;
const MIN_TOOLTIP_COLUMN_WIDTH_PX = 200;

interface TooltipPayloadItem {
  dataKey: unknown;
  value: number;
  color: string;
  payload: ChartDatum;
}

export interface HistoricalTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  getMarketLabel: (marketAddress: string) => string;
  othersLabel: string;
  viewBox?: TooltipViewBox;
}

interface BreakdownItem {
  key: string;
  value: number;
  color: string;
}

// Adds the rows past the limit into the others row
const mergeRowsAboveLimit = ({
  items,
  maxRowCount,
}: { items: BreakdownItem[]; maxRowCount: number }) => {
  if (items.length <= maxRowCount) {
    return items;
  }

  const topItems = items.slice(0, maxRowCount - 1);
  const keptItems = topItems.filter(item => item.key !== OTHERS_KEY);
  const mergedItems = [
    ...topItems.filter(item => item.key === OTHERS_KEY),
    ...items.slice(maxRowCount - 1),
  ];
  const othersItem = mergedItems.find(item => item.key === OTHERS_KEY) ?? mergedItems[0];

  return [
    ...keptItems,
    {
      key: OTHERS_KEY,
      value: mergedItems.reduce((total, item) => total + item.value, 0),
      color: othersItem.color,
    },
  ];
};

export const HistoricalTooltip: React.FC<HistoricalTooltipProps> = ({
  active,
  payload,
  getMarketLabel,
  othersLabel,
  viewBox,
}) => {
  const { language } = useTranslation();
  const {
    ref: tooltipRef,
    style: tooltipStyle,
    maxWidthPx: tooltipMaxWidthPx,
  } = useTooltipWidthStyle({
    minWidthPx: MIN_TOOLTIP_WIDTH_PX,
    viewBox,
  });

  if (!active || !payload || payload.length === 0) {
    return null;
  }
  const datum = payload[0].payload;

  const sortedItems = payload
    .map(item => {
      if (typeof item.dataKey !== 'string' || item.dataKey === TOTAL_KEY) {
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
    .filter((item): item is BreakdownItem => !!item)
    .sort((itemA, itemB) => itemB.value - itemA.value);

  const columnsWidthPx = tooltipMaxWidthPx ?? viewBox?.width ?? Number.POSITIVE_INFINITY;
  const maxColumnCount = Math.max(Math.floor(columnsWidthPx / MIN_TOOLTIP_COLUMN_WIDTH_PX), 1);

  const breakdown = mergeRowsAboveLimit({
    items: sortedItems,
    maxRowCount: maxColumnCount * MAX_TOOLTIP_ROWS_PER_COLUMN,
  });

  const columnCount = Math.max(
    Math.min(Math.ceil(breakdown.length / MAX_TOOLTIP_ROWS_PER_COLUMN), maxColumnCount),
    1,
  );
  const rowCount = Math.ceil(breakdown.length / columnCount);

  return (
    <div className={chartTooltipContainerClassName} ref={tooltipRef} style={tooltipStyle}>
      <div className="flex items-center justify-between gap-3 mb-2 pb-2 border-b border-subtle">
        <span className="text-b2r text-secondary">
          {formatTooltipDate({ timestampMs: datum.timestamp, languageTag: language.bcp47Tag })}
        </span>
        <span className="text-b2s text-primary">
          {formatAbsoluteDollarsToReadableValue(datum.total)}
        </span>
      </div>

      {breakdown.length > 0 && (
        <div
          className="grid grid-flow-col gap-x-6"
          style={{
            gridTemplateRows: `repeat(${rowCount}, auto)`,
            gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))`,
          }}
        >
          {breakdown.map(item => {
            const label = item.key === OTHERS_KEY ? othersLabel : getMarketLabel(item.key);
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
      )}
    </div>
  );
};
