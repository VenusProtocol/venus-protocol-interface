import { theme } from '@venusprotocol/ui';
import { useGetRiskDashboardStablecoinRates } from 'clients/api';
import { Card, ChartYAxisTick } from 'components';
import { ChartContent } from 'containers/ChartContent';
import { useTranslation } from 'libs/translations';
import { useMemo } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart as RCLineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartLegend } from '../../ChartLegend';
import { formatAbsoluteDollarsToReadableValue } from '../../formatAbsoluteDollarsToReadableValue';
import { formatDateLabel } from '../../formatDateLabel';
import { TotalsTooltip } from './TotalsTooltip';
import { buildChartData } from './buildChartData';

export const StablecoinTotalsChart: React.FC = () => {
  const { t, language } = useTranslation();
  const { data, isLoading, isError } = useGetRiskDashboardStablecoinRates();

  const chartData = useMemo(() => (data ? buildChartData(data.series) : []), [data]);

  return (
    <Card className="p-4 sm:p-6">
      <h2 className="text-lg">{t('statsPage.rates.totals.title')}</h2>
      <p className="text-b1r text-secondary mb-2">{t('statsPage.rates.corePoolStablecoinsOnly')}</p>
      <ChartLegend
        className="mb-4"
        items={[
          {
            key: 'supply',
            label: t('statsPage.rates.totals.supplyLabel'),
            color: theme.colors.blue,
          },
          {
            key: 'borrows',
            label: t('statsPage.rates.totals.borrowLabel'),
            color: theme.colors.red,
          },
        ]}
      />

      <div className="w-full h-100 flex items-center justify-center">
        <ChartContent
          isLoading={isLoading}
          isUnavailable={isError || !data}
          unavailableMessage={t('statsPage.rates.totals.unavailable')}
          isEmpty={chartData.length === 0}
          noDataMessage={t('statsPage.rates.totals.noData')}
        >
          <ResponsiveContainer className="[&_.recharts-surface]:overflow-visible">
            <RCLineChart data={chartData} margin={{ top: 16, left: 0, right: 8, bottom: 0 }}>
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
                content={<TotalsTooltip />}
              />

              <Line
                dataKey="supplyDollars"
                stroke={theme.colors.blue}
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
              <Line
                dataKey="borrowsDollars"
                stroke={theme.colors.red}
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
            </RCLineChart>
          </ResponsiveContainer>
        </ChartContent>
      </div>
    </Card>
  );
};
