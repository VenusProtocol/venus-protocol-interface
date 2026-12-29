import { theme } from '@venusprotocol/ui';
import { useGetRiskDashboardMarketSnapshots } from 'clients/api';
import { Card, ChartYAxisTick } from 'components';
import { ChartContent } from 'containers/ChartContent';
import { useTranslation } from 'libs/translations';
import { useMemo, useState } from 'react';
import { useUID } from 'react-uid';
import {
  Area,
  CartesianGrid,
  AreaChart as RCAreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CardHeader } from '../CardHeader';
import { HistoryPeriodButtonGroup } from '../HistoryPeriodButtonGroup';
import { DEFAULT_HISTORY_PERIOD_DAYS } from '../HistoryPeriodButtonGroup/constants';
import { convertCentsToDollars } from '../convertCentsToDollars';
import { filterSeriesByDays } from '../filterSeriesByDays';
import { formatAbsoluteDollarsToReadableValue } from '../formatAbsoluteDollarsToReadableValue';
import { formatDateLabel } from '../formatDateLabel';
import { roundUpToScale } from '../roundUpToScale';
import { LiquidityTooltip } from './LiquidityTooltip';
import type { ChartDatum } from './types';

export const HistoricalLiquidityChart: React.FC = () => {
  const { t, language } = useTranslation();
  const [days, setDays] = useState(DEFAULT_HISTORY_PERIOD_DAYS);
  const { data, isLoading, isError } = useGetRiskDashboardMarketSnapshots({ kind: 'year' });
  const gradientId = `gradient-${useUID()}`;

  const chartData = useMemo<ChartDatum[]>(() => {
    if (!data) {
      return [];
    }
    return filterSeriesByDays({ series: data.series, days }).map(slot => ({
      timestamp: new Date(slot.blockTimestamp).getTime(),
      blockNumber: slot.blockNumber,
      liquidity: convertCentsToDollars(slot.totalLiquidityUsdCents),
    }));
  }, [data, days]);

  return (
    <Card className="p-4 sm:p-6">
      <CardHeader title={t('statsPage.historicalLiquidity.title')}>
        <HistoryPeriodButtonGroup days={days} onDaysChange={setDays} />
      </CardHeader>

      <div className="w-full h-100 flex items-center justify-center">
        <ChartContent
          isLoading={isLoading}
          isUnavailable={isError || !data}
          unavailableMessage={t('statsPage.historicalLiquidity.unavailable')}
          isEmpty={chartData.length === 0}
          noDataMessage={t('statsPage.historicalLiquidity.noData')}
        >
          <ResponsiveContainer className="[&_.recharts-surface]:overflow-visible">
            <RCAreaChart data={chartData} margin={{ top: 16, left: 0, right: 8, bottom: 0 }}>
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={theme.colors.green} stopOpacity={0.2} />
                  <stop offset="100%" stopColor={theme.colors.green} stopOpacity={0} />
                </linearGradient>
              </defs>

              <CartesianGrid stroke={theme.colors.lightGrey} strokeOpacity={0.3} vertical={false} />

              <XAxis
                dataKey="timestamp"
                type="number"
                domain={['dataMin', 'dataMax']}
                scale="time"
                axisLine={false}
                tickLine={false}
                tickMargin={8}
                minTickGap={64}
                stroke={theme.colors.grey}
                tickFormatter={(timestampMs: number) =>
                  formatDateLabel({ timestampMs, languageTag: language.bcp47Tag })
                }
                className="text-xs"
              />

              <YAxis
                axisLine={false}
                tickLine={false}
                tickMargin={8}
                width={72}
                stroke={theme.colors.grey}
                domain={[0, roundUpToScale]}
                tick={({ payload, y }) => (
                  <ChartYAxisTick
                    value={formatAbsoluteDollarsToReadableValue(payload.value)}
                    y={y}
                  />
                )}
                className="text-xs"
              />

              <Tooltip
                cursor={{ stroke: theme.colors.lightGrey, strokeOpacity: 0.5 }}
                content={
                  <LiquidityTooltip
                    liquidityLabel={t('statsPage.historicalLiquidity.tooltipLabel')}
                  />
                }
              />

              <Area
                dataKey="liquidity"
                fill={`url(#${gradientId})`}
                fillOpacity={1}
                stroke={theme.colors.green}
                strokeWidth={2}
                isAnimationActive={false}
              />
            </RCAreaChart>
          </ResponsiveContainer>
        </ChartContent>
      </div>
    </Card>
  );
};
