import { theme } from '@venusprotocol/ui';
import { useGetRiskDashboardMarketSnapshots } from 'clients/api';
import { Card } from 'components';
import { useGetVTokens } from 'libs/tokens/hooks/useGetVTokens';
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
import { getAddress } from 'viem';
import { ChartContent } from '../ChartContent';
import { formatAbsoluteDollarsToReadableValue } from '../formatAbsoluteDollarsToReadableValue';
import { formatDateLabel } from '../formatDateLabel';
import { roundUpToScale } from '../roundUpToScale';
import type { Metric } from '../types';
import { useMarketColors } from '../useMarketColors';
import { HistoricalTooltip } from './HistoricalTooltip';
import { buildChartData } from './buildChartData';
import { computePeakByMarket } from './computePeakByMarket';
import { OTHERS_KEY } from './constants';
import { orderMajorMarketsByPeak } from './orderMajorMarketsByPeak';
import type { MarketMeta } from './types';

export interface HistoricalMarketChartProps {
  metric: Metric;
}

export const HistoricalMarketChart: React.FC<HistoricalMarketChartProps> = ({ metric }) => {
  const { t, language } = useTranslation();
  const { data, isLoading, isError } = useGetRiskDashboardMarketSnapshots({ kind: 'year' });
  const vTokens = useGetVTokens();
  const { colorByMarket } = useMarketColors();

  const marketMetaByAddress = useMemo(() => {
    const map: Record<string, MarketMeta> = {};
    for (const vToken of vTokens) {
      map[getAddress(vToken.address)] = { symbol: vToken.underlyingToken.symbol };
    }
    return map;
  }, [vTokens]);

  const peakByMarket = useMemo(
    () => (data ? computePeakByMarket(data.series, metric) : new Map<string, number>()),
    [data, metric],
  );

  const majorMarkets = useMemo(() => orderMajorMarketsByPeak(peakByMarket), [peakByMarket]);

  const majorMarketSet = useMemo(() => new Set(majorMarkets), [majorMarkets]);

  const chartData = useMemo(
    () => (data ? buildChartData(data.series, metric, market => majorMarketSet.has(market)) : []),
    [data, metric, majorMarketSet],
  );

  const hasOthers = useMemo(
    () => chartData.some(datum => typeof datum[OTHERS_KEY] === 'number'),
    [chartData],
  );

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
                content={
                  <HistoricalTooltip
                    marketMetaByAddress={marketMetaByAddress}
                    othersLabel={othersLabel}
                  />
                }
              />

              {majorMarkets.map(market => (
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

              {hasOthers && (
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
    </Card>
  );
};
