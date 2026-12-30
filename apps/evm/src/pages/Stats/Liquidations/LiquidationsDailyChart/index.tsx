import { theme } from '@venusprotocol/ui';
import { type LiquidationsInterval, useGetLiquidationsDaily } from 'clients/api';
import { Card, ChartYAxisTick } from 'components';
import { ChartContent } from 'containers/ChartContent';
import { useTranslation } from 'libs/translations';
import { useMemo } from 'react';
import {
  Bar,
  CartesianGrid,
  BarChart as RCBarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { getPeriodStartMs } from 'utilities';
import { formatInteger } from '../../formatInteger';
import { roundUpToScale } from '../../roundUpToScale';
import { DailyTooltip } from './DailyTooltip';
import { buildChartData } from './buildChartData';
import { selectDayTickFormatter } from './selectDayTickFormatter';

export interface LiquidationsDailyChartProps {
  periodDays?: number;
  interval?: LiquidationsInterval;
}

export const LiquidationsDailyChart: React.FC<LiquidationsDailyChartProps> = ({
  periodDays,
  interval,
}) => {
  const { t, language } = useTranslation();
  const { data, dataUpdatedAt, isLoading, isError } = useGetLiquidationsDaily({
    periodDays,
    interval,
  });
  // Use the fetch time, so the chart covers the same period as the data
  const chartData = useMemo(() => {
    if (!data) {
      return [];
    }

    return buildChartData({
      series: data.series,
      fromMs: getPeriodStartMs({ days: periodDays, nowMs: dataUpdatedAt }),
      nowMs: dataUpdatedAt,
      interval,
    });
  }, [data, dataUpdatedAt, periodDays, interval]);

  return (
    <Card className="p-4 sm:p-6">
      <h2 className="text-lg mb-4">{t('statsPage.liquidations.dailyChart.title')}</h2>

      <div className="w-full h-100 flex items-center justify-center">
        <ChartContent
          isLoading={isLoading}
          isUnavailable={isError || !data}
          unavailableMessage={t('statsPage.liquidations.dailyChart.unavailable')}
          isEmpty={chartData.length === 0}
          noDataMessage={t('statsPage.liquidations.dailyChart.noData')}
        >
          <ResponsiveContainer className="[&_.recharts-surface]:overflow-visible">
            <RCBarChart data={chartData} margin={{ top: 20, left: 0, right: 8, bottom: 0 }}>
              <CartesianGrid stroke={theme.colors.lightGrey} strokeOpacity={0.3} vertical={false} />

              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tickFormatter={selectDayTickFormatter({
                  series: chartData,
                  languageTag: language.bcp47Tag,
                  withTime: !!interval,
                })}
                stroke={theme.colors.grey}
                tickMargin={8}
                minTickGap={48}
                className="text-xs"
              />

              <YAxis
                axisLine={false}
                tickLine={false}
                tickMargin={8}
                width={72}
                stroke={theme.colors.grey}
                domain={[0, roundUpToScale]}
                allowDecimals={false}
                tick={({ payload, y }) => (
                  <ChartYAxisTick value={formatInteger(payload.value)} y={y} />
                )}
                className="text-xs"
              />

              <Tooltip
                cursor={{ fill: theme.colors.lightGrey, fillOpacity: 0.1 }}
                content={<DailyTooltip withTime={!!interval} />}
              />

              <Bar dataKey="count" fill={theme.colors.red} radius={[4, 4, 0, 0]} />
            </RCBarChart>
          </ResponsiveContainer>
        </ChartContent>
      </div>
    </Card>
  );
};
