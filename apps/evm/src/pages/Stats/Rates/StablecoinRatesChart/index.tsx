import { theme } from '@venusprotocol/ui';
import { useGetRiskDashboardStablecoinRates } from 'clients/api';
import { Card } from 'components';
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
import { formatPercentageToReadableValue, formatToReadableDate } from 'utilities';
import { ChartContent } from '../../ChartContent';
import { RatesTooltip } from './RatesTooltip';
import { buildChartData } from './buildChartData';

export const StablecoinRatesChart: React.FC = () => {
  const { t } = useTranslation();
  const { data, isLoading, isError } = useGetRiskDashboardStablecoinRates();

  const chartData = useMemo(() => (data ? buildChartData(data.series) : []), [data]);

  return (
    <Card className="p-4 sm:p-6">
      <h2 className="text-lg mb-4">{t('statsPage.rates.stablecoinRates.title')}</h2>

      <div className="w-full h-100 flex items-center justify-center">
        <ChartContent
          isLoading={isLoading}
          isUnavailable={isError || !data}
          unavailableMessage={t('statsPage.rates.stablecoinRates.unavailable')}
          isEmpty={chartData.length === 0}
          noDataMessage={t('statsPage.rates.stablecoinRates.noData')}
        >
          <ResponsiveContainer>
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
                tickFormatter={(value: number) => formatToReadableDate({ timestampMs: value, t })}
                tick={{ fill: theme.colors.grey, fontSize: 11 }}
              />

              <YAxis
                axisLine={false}
                tickLine={false}
                tickMargin={8}
                width={72}
                stroke={theme.colors.grey}
                tick={({ payload, x, y }) => (
                  <text x={x} y={y} dy={4} textAnchor="end" fill={theme.colors.grey} fontSize={12}>
                    {formatPercentageToReadableValue(payload.value)}
                  </text>
                )}
              />

              <Tooltip
                cursor={{ stroke: theme.colors.lightGrey, strokeOpacity: 0.5 }}
                content={<RatesTooltip />}
              />

              <Line
                dataKey="supplyApyPercentage"
                stroke={theme.colors.blue}
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
              <Line
                dataKey="borrowApyPercentage"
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
