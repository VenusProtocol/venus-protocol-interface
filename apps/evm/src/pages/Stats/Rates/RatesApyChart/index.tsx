import { theme } from '@venusprotocol/ui';
import { useGetRiskDashboardRatesHistory } from 'clients/api';
import { Card } from 'components';
import { useGetVTokens } from 'libs/tokens/hooks/useGetVTokens';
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
import { getAddress } from 'viem';
import { ChartContent } from '../../ChartContent';
import type { Metric } from '../../types';
import { useMarketColors } from '../../useMarketColors';
import { ApyTooltip } from './ApyTooltip';
import { buildChartData } from './buildChartData';
import { collectMarketsByLatestApy } from './collectMarketsByLatestApy';

export interface RatesApyChartProps {
  metric: Metric;
}

export const RatesApyChart: React.FC<RatesApyChartProps> = ({ metric }) => {
  const { t } = useTranslation();
  const { data, isLoading, isError } = useGetRiskDashboardRatesHistory({ topTokens: true });
  const vTokens = useGetVTokens();
  const { colorByMarket } = useMarketColors();

  const symbolByMarket = useMemo(() => {
    const map: Record<string, string> = {};
    for (const vToken of vTokens) {
      map[getAddress(vToken.address)] = vToken.underlyingToken.symbol;
    }
    return map;
  }, [vTokens]);

  const markets = useMemo(
    () => (data ? collectMarketsByLatestApy(data.series, metric) : []),
    [data, metric],
  );

  const chartData = useMemo(
    () => (data ? buildChartData(data.series, metric) : []),
    [data, metric],
  );

  // t('statsPage.rates.apyChart.supply.title')
  // t('statsPage.rates.apyChart.supply.unavailable')
  // t('statsPage.rates.apyChart.supply.noData')
  // t('statsPage.rates.apyChart.borrows.title')
  // t('statsPage.rates.apyChart.borrows.unavailable')
  // t('statsPage.rates.apyChart.borrows.noData')
  const title = t(`statsPage.rates.apyChart.${metric}.title`);
  const unavailableMessage = t(`statsPage.rates.apyChart.${metric}.unavailable`);
  const noDataMessage = t(`statsPage.rates.apyChart.${metric}.noData`);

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
                content={<ApyTooltip symbolByMarket={symbolByMarket} />}
              />

              {markets.map(market => (
                <Line
                  key={market}
                  dataKey={market}
                  stroke={colorByMarket[market] ?? theme.colors.grey}
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                  connectNulls
                />
              ))}
            </RCLineChart>
          </ResponsiveContainer>
        </ChartContent>
      </div>
    </Card>
  );
};
