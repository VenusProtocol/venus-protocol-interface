import { theme } from '@venusprotocol/ui';
import { useGetRiskDashboardStablecoinRates } from 'clients/api';
import { Card, ChartYAxisTick } from 'components';
import { ChartContent } from 'containers/ChartContent';
import { useTranslation } from 'libs/translations';
import { useMemo } from 'react';
import {
  Area,
  CartesianGrid,
  AreaChart as RCAreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { convertDecimalToPercentage, formatPercentageToReadableValue } from 'utilities';
import { ChartLegend } from '../../ChartLegend';
import { formatDateLabel } from '../../formatDateLabel';
import type { Metric } from '../../types';
import { useGetMarketLabel } from '../../useGetMarketLabel';
import { useMarketColors } from '../../useMarketColors';
import { DominanceTooltip } from './DominanceTooltip';
import { buildChartData } from './buildChartData';
import { collectMarketsByLatestShare } from './collectMarketsByLatestShare';

export interface StablecoinDominanceChartProps {
  metric: Metric;
}

export const StablecoinDominanceChart: React.FC<StablecoinDominanceChartProps> = ({ metric }) => {
  const { t, language } = useTranslation();
  const { data, isLoading, isError } = useGetRiskDashboardStablecoinRates();
  const getMarketLabel = useGetMarketLabel();

  const markets = useMemo(
    () => (data ? collectMarketsByLatestShare(data.series, metric) : []),
    [data, metric],
  );
  const { colorByMarket } = useMarketColors(markets);

  const chartData = useMemo(
    () => (data ? buildChartData(data.series, metric) : []),
    [data, metric],
  );

  // t('statsPage.rates.dominance.supply.title')
  // t('statsPage.rates.dominance.supply.unavailable')
  // t('statsPage.rates.dominance.supply.noData')
  // t('statsPage.rates.dominance.borrows.title')
  // t('statsPage.rates.dominance.borrows.unavailable')
  // t('statsPage.rates.dominance.borrows.noData')
  const title = t(`statsPage.rates.dominance.${metric}.title`);
  const unavailableMessage = t(`statsPage.rates.dominance.${metric}.unavailable`);
  const noDataMessage = t(`statsPage.rates.dominance.${metric}.noData`);

  return (
    <Card className="p-4 sm:p-6">
      <h2 className="text-lg">{title}</h2>
      <p className="text-b1r text-secondary mb-2">{t('statsPage.rates.corePoolStablecoinsOnly')}</p>
      <ChartLegend
        className="mb-4"
        items={markets.map(market => ({
          key: market,
          label: getMarketLabel(market),
          color: colorByMarket[market] ?? theme.colors.grey,
        }))}
      />

      <div className="w-full h-100 flex items-center justify-center">
        <ChartContent
          isLoading={isLoading}
          isUnavailable={isError || !data}
          unavailableMessage={unavailableMessage}
          isEmpty={chartData.length === 0}
          noDataMessage={noDataMessage}
        >
          <ResponsiveContainer className="[&_.recharts-surface]:overflow-visible">
            <RCAreaChart
              data={chartData}
              stackOffset="expand"
              margin={{ top: 16, left: 0, right: 8, bottom: 0 }}
            >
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
                domain={[0, 1]}
                tick={({ payload, y }) => (
                  <ChartYAxisTick
                    value={formatPercentageToReadableValue(
                      convertDecimalToPercentage(payload.value),
                    )}
                    y={y}
                  />
                )}
                className="text-xs"
              />

              <Tooltip
                cursor={{ stroke: theme.colors.lightGrey, strokeOpacity: 0.5 }}
                content={<DominanceTooltip getMarketLabel={getMarketLabel} />}
              />

              {markets.map(market => (
                <Area
                  key={market}
                  dataKey={market}
                  stackId="share"
                  fill={colorByMarket[market] ?? theme.colors.grey}
                  fillOpacity={0.8}
                  stroke={colorByMarket[market] ?? theme.colors.grey}
                  strokeWidth={0}
                  isAnimationActive={false}
                />
              ))}
            </RCAreaChart>
          </ResponsiveContainer>
        </ChartContent>
      </div>
    </Card>
  );
};
