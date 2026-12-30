import { cn } from '@venusprotocol/ui';

import { Tooltip } from 'components';
import { SMART_DCA_DEFAULT_MONTHS } from 'constants/smartDca';
import { useTranslation } from 'libs/translations';
import type { Token } from 'types';
import type { SmartDcaProjectionStep } from 'utilities';
import { formatSmartDcaDate, formatSmartDcaTokens, getSmartDcaBuyDates } from 'utilities';

const MAX_BRICK_ROWS = 36;

export interface PlanChartProps {
  months: number;
  firstBuyDate: Date;
  buyDates: Date[];
  steps: SmartDcaProjectionStep[];
  stableToken: Token;
  assetToken: Token;
  isDimmed?: boolean;
  className?: string;
  barsClassName?: string;
}

export const PlanChart: React.FC<PlanChartProps> = ({
  months,
  firstBuyDate,
  buyDates,
  steps,
  stableToken,
  assetToken,
  isDimmed = false,
  className,
  barsClassName = 'h-45',
}) => {
  const { t, language } = useTranslation();
  const columnCount = months >= 2 ? months : SMART_DCA_DEFAULT_MONTHS;
  const rowCount = Math.min(columnCount, MAX_BRICK_ROWS);
  const isSolid = columnCount > MAX_BRICK_ROWS;
  const dates =
    buyDates.length === columnCount
      ? buyDates
      : getSmartDcaBuyDates({ firstBuyDate, count: columnCount });

  const midDate = dates[Math.floor((columnCount - 1) / 2)];
  const lastDate = dates[columnCount - 1];

  return (
    <div aria-hidden className={cn('transition-opacity', isDimmed && 'opacity-35', className)}>
      <div
        className={cn(
          'group/chart flex items-end',
          barsClassName,
          columnCount > 36 && 'gap-0.5',
          columnCount <= 36 && columnCount > 24 && 'gap-[3px]',
          columnCount <= 24 && 'gap-1',
        )}
      >
        {dates.map((date, columnIndex) => {
          const boughtRows = Math.round((rowCount * (columnIndex + 1)) / columnCount);
          const step = steps[columnIndex];

          const column = isSolid ? (
            <div className="flex h-full flex-col">
              <div
                className="min-h-0 rounded-t-[2px] bg-neutral"
                style={{ flex: `${1 - (columnIndex + 1) / columnCount} 1 0` }}
              />
              <div
                className="min-h-0 rounded-b-[2px] bg-brand"
                style={{ flex: `${(columnIndex + 1) / columnCount} 1 0` }}
              />
            </div>
          ) : (
            <div
              className={cn(
                'flex h-full flex-col',
                rowCount > 24 && 'gap-px',
                rowCount <= 24 && 'gap-0.5',
              )}
            >
              {Array.from({ length: rowCount }, (_, rowIndex) => (
                <div
                  key={rowIndex}
                  className={cn(
                    'flex-1 rounded-[2px]',
                    rowIndex < rowCount - boughtRows && 'bg-neutral',
                    rowIndex >= rowCount - boughtRows && 'bg-brand',
                  )}
                />
              ))}
            </div>
          );

          if (!step) {
            return (
              <div key={date.getTime()} className="h-full min-w-0 flex-1">
                {column}
              </div>
            );
          }

          return (
            <Tooltip
              key={date.getTime()}
              className="h-full min-w-0 flex-1 transition-opacity group-hover/chart:opacity-45 hover:opacity-100!"
              content={
                <div className="flex w-46 flex-col gap-1.5 text-sm">
                  <span className="font-semibold text-primary">
                    {t('smartDca.chart.month', { index: columnIndex + 1, total: columnCount })}
                  </span>
                  <span className="flex justify-between gap-3">
                    {t('smartDca.chart.bought')}
                    <b className="font-semibold text-brand">
                      {formatSmartDcaTokens({
                        value: step.holdingTokens,
                        token: assetToken,
                        decimalPlaces: 4,
                      })}
                    </b>
                  </span>
                  <span className="flex justify-between gap-3">
                    {t('smartDca.chart.waiting')}
                    <b className="font-semibold text-primary">
                      {formatSmartDcaTokens({
                        value: step.waitingTokens,
                        token: stableToken,
                        isStable: true,
                        decimalPlaces: 0,
                      })}
                    </b>
                  </span>
                </div>
              }
            >
              {column}
            </Tooltip>
          );
        })}
      </div>

      <div className="mt-3 flex justify-between text-xs text-secondary">
        <span>{formatSmartDcaDate(dates[0], 'shortDate', language.bcp47Tag)}</span>
        {columnCount > 2 && (
          <span>{formatSmartDcaDate(midDate, 'shortDate', language.bcp47Tag)}</span>
        )}
        <span>{formatSmartDcaDate(lastDate, 'fullDate', language.bcp47Tag)}</span>
      </div>
    </div>
  );
};
