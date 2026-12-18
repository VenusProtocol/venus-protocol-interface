import { theme } from '@venusprotocol/ui';
import { useGetRiskDashboardMarketSnapshots } from 'clients/api';
import { Card } from 'components';
import { ChartContent } from 'containers/ChartContent';
import { useBreakpointUp } from 'hooks/responsive';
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
import { filterSeriesByDays } from '../filterSeriesByDays';
import { formatAbsoluteDollarsToReadableValue } from '../formatAbsoluteDollarsToReadableValue';
import { formatDateLabel } from '../formatDateLabel';
import { roundUpToScale } from '../roundUpToScale';
import type { Metric } from '../types';
import { useGetMarketLabel } from '../useGetMarketLabel';
import { useMarketColors } from '../useMarketColors';
import { CurrentBreakdown } from './CurrentBreakdown';
import { HistoricalTooltip } from './HistoricalTooltip';
import { buildChartData } from './buildChartData';
import {
  MAX_TOOLTIP_COLUMNS_ON_PHONE,
  MAX_TOOLTIP_ROWS_PER_COLUMN,
  OTHERS_KEY,
  TOTAL_KEY,
} from './constants';
import { removeLiquidityHubShareMarkets } from './removeLiquidityHubShareMarkets';
import { selectTopMarkets } from './selectTopMarkets';
import type { SupplyBorrowsView } from './types';

export interface HistoricalMarketChartProps {
  metric: Metric;
  view: SupplyBorrowsView;
  marketCount: number;
  days: number;
}

export const HistoricalMarketChart: React.FC<HistoricalMarketChartProps> = ({
  metric,
  view,
  marketCount,
  days,
}) => {
  const { t, language } = useTranslation();
  const { data, isLoading, isError } = useGetRiskDashboardMarketSnapshots({ kind: 'year' });
  const { colorByMarket } = useMarketColors();
  const getMarketLabel = useGetMarketLabel();
  const isSmOrUp = useBreakpointUp('sm');
  const isPhoneTooltipWide =
    !isSmOrUp && view === 'byAsset' && marketCount >= MAX_TOOLTIP_ROWS_PER_COLUMN;

  const series = useMemo(
    () =>
      data ? removeLiquidityHubShareMarkets(filterSeriesByDays({ series: data.series, days })) : [],
    [data, days],
  );

  const topMarkets = useMemo(
    () => selectTopMarkets({ slot: series[series.length - 1], metric, count: marketCount }),
    [series, metric, marketCount],
  );

  const topMarketAddresses = useMemo(
    () => topMarkets.map(market => market.marketAddress),
    [topMarkets],
  );

  const chartData = useMemo(() => {
    const topMarketAddressSet = new Set<string>(topMarketAddresses);
    return buildChartData(series, metric, market => topMarketAddressSet.has(market));
  }, [series, metric, topMarketAddresses]);

  const breakdownData = useMemo(
    () =>
      topMarkets.map(market => ({
        ...market,
        label: getMarketLabel(market.marketAddress),
        color: colorByMarket[market.marketAddress] ?? theme.colors.grey,
      })),
    [topMarkets, getMarketLabel, colorByMarket],
  );

  const hasOthers = useMemo(
    () => chartData.some(datum => typeof datum[OTHERS_KEY] === 'number'),
    [chartData],
  );

  const totalColor = metric === 'supply' ? theme.colors.blue : theme.colors.red;

  // t('statsPage.historicalMarketChart.supply.title')
  // t('statsPage.historicalMarketChart.supply.unavailable')
  // t('statsPage.historicalMarketChart.supply.noData')
  // t('statsPage.historicalMarketChart.borrows.title')
  // t('statsPage.historicalMarketChart.borrows.unavailable')
  // t('statsPage.historicalMarketChart.borrows.noData')
  const title = t(`statsPage.historicalMarketChart.${metric}.title`);
  const unavailableMessage = t(`statsPage.historicalMarketChart.${metric}.unavailable`);
  const noDataMessage = t(`statsPage.historicalMarketChart.${metric}.noData`);
  const othersLabel = t('statsPage.historicalMarketChart.others');

  return (
    <Card className="p-4 sm:p-6">
      <h2 className="text-lg mb-4">{title}</h2>

      <div className="w-full h-100 flex items-center justify-center">
        <ChartContent
          isLoading={isLoading}
          isUnavailable={isError || !data}
          unavailableMessage={unavailableMessage}
          isEmpty={chartData.length === 0}
          noDataMessage={noDataMessage}
        >
          <ResponsiveContainer>
            <RCAreaChart data={chartData} margin={{ top: 16, left: 0, right: 8, bottom: 0 }}>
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
                tick={{ fill: theme.colors.grey, fontSize: 11 }}
              />

              <YAxis
                axisLine={false}
                tickLine={false}
                tickMargin={8}
                width={72}
                stroke={theme.colors.grey}
                domain={[0, roundUpToScale]}
                tick={({ payload, x, y }) => (
                  <text x={x} y={y} dy={4} textAnchor="end" fill={theme.colors.grey} fontSize={12}>
                    {formatAbsoluteDollarsToReadableValue(payload.value)}
                  </text>
                )}
              />

              <Tooltip
                cursor={{ stroke: theme.colors.lightGrey, strokeOpacity: 0.5 }}
                // On phones, keep the wide tooltip on the screen
                position={isPhoneTooltipWide ? { x: 0 } : undefined}
                content={
                  <HistoricalTooltip
                    getMarketLabel={getMarketLabel}
                    othersLabel={othersLabel}
                    maxColumnCount={isSmOrUp ? undefined : MAX_TOOLTIP_COLUMNS_ON_PHONE}
                  />
                }
              />

              {view === 'total' && (
                <Area
                  dataKey={TOTAL_KEY}
                  fill={totalColor}
                  fillOpacity={0.4}
                  stroke={totalColor}
                  strokeWidth={2}
                  isAnimationActive={false}
                />
              )}

              {view === 'byAsset' &&
                topMarketAddresses.map(market => (
                  <Area
                    key={market}
                    dataKey={market}
                    stackId="metric"
                    fill={colorByMarket[market] ?? theme.colors.grey}
                    fillOpacity={0.8}
                    stroke={colorByMarket[market] ?? theme.colors.grey}
                    strokeWidth={0}
                    isAnimationActive={false}
                  />
                ))}

              {view === 'byAsset' && hasOthers && (
                <Area
                  key={OTHERS_KEY}
                  dataKey={OTHERS_KEY}
                  stackId="metric"
                  fill={theme.colors.grey}
                  fillOpacity={0.5}
                  stroke={theme.colors.grey}
                  strokeWidth={0}
                  isAnimationActive={false}
                />
              )}
            </RCAreaChart>
          </ResponsiveContainer>
        </ChartContent>
      </div>

      {view === 'total' && breakdownData.length > 0 && (
        <CurrentBreakdown
          data={breakdownData}
          blockTimestamp={series[series.length - 1].blockTimestamp}
        />
      )}
    </Card>
  );
};
