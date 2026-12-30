import { theme } from '@venusprotocol/ui';
import { type LiquidationsDistributionAxis, useGetLiquidationsDistribution } from 'clients/api';
import { Card } from 'components';
import { ChartContent } from 'containers/ChartContent';
import { useTranslation } from 'libs/translations';
import { useMemo } from 'react';
import {
  Bar,
  CartesianGrid,
  Cell,
  BarChart as RCBarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { OTHERS_KEY } from '../../HistoricalMarketChart/constants';
import { MarketLabelAxisTick } from '../../MarketLabelAxisTick';
import { BAR_CHART_MARGIN } from '../../constants';
import { formatDollarsToReadableValue } from '../../formatDollarsToReadableValue';
import { roundUpToScale } from '../../roundUpToScale';
import { useBarChartHeightPx } from '../../useBarChartHeightPx';
import { useBarTooltipPosition } from '../../useBarTooltipPosition';
import { useGetMarketLabel } from '../../useGetMarketLabel';
import { useMarketColors } from '../../useMarketColors';
import { useMarketLabelAxisWidth } from '../../useMarketLabelAxisWidth';
import { DistributionTooltip } from './DistributionTooltip';
import { buildChartData } from './buildChartData';

export interface LiquidationsDistributionChartProps {
  by: LiquidationsDistributionAxis;
  periodDays?: number;
}

export const LiquidationsDistributionChart: React.FC<LiquidationsDistributionChartProps> = ({
  by,
  periodDays,
}) => {
  const tooltipPosition = useBarTooltipPosition();
  const { t } = useTranslation();
  const { data, isLoading, isError } = useGetLiquidationsDistribution({ by, periodDays });
  const getMarketLabel = useGetMarketLabel();
  const othersLabel = t('statsPage.historicalMarketChart.others');

  const chartData = useMemo(
    () => (data ? buildChartData({ rows: data.rows, getMarketLabel, othersLabel }) : []),
    [data, getMarketLabel, othersLabel],
  );
  const chartMarketAddresses = useMemo(
    () => chartData.map(datum => datum.marketAddress),
    [chartData],
  );
  const { colorByMarket } = useMarketColors(chartMarketAddresses);
  const labels = useMemo(() => chartData.map(datum => datum.symbol), [chartData]);
  const marketLabelAxisWidthPx = useMarketLabelAxisWidth(labels);
  const chartHeightPx = useBarChartHeightPx({ labels, isLoading });

  // t('statsPage.liquidations.distributionChart.byCollateralTitle')
  // t('statsPage.liquidations.distributionChart.byDebtTitle')
  const title = t(
    by === 'collateral'
      ? 'statsPage.liquidations.distributionChart.byCollateralTitle'
      : 'statsPage.liquidations.distributionChart.byDebtTitle',
  );

  return (
    <Card className="p-4 sm:p-6">
      <h2 className="text-lg mb-4">{title}</h2>

      <div
        className="w-full min-h-64 flex items-center justify-center"
        style={{ height: `${chartHeightPx}px` }}
      >
        <ChartContent
          isLoading={isLoading}
          isUnavailable={isError || !data}
          unavailableMessage={t('statsPage.liquidations.distributionChart.unavailable')}
          isEmpty={chartData.length === 0}
          noDataMessage={t('statsPage.liquidations.distributionChart.noData')}
        >
          <ResponsiveContainer className="[&_.recharts-surface]:overflow-visible">
            <RCBarChart data={chartData} layout="vertical" margin={BAR_CHART_MARGIN}>
              <CartesianGrid
                stroke={theme.colors.lightGrey}
                strokeOpacity={0.3}
                horizontal={false}
              />

              <XAxis
                type="number"
                interval="equidistantPreserveStart"
                axisLine={false}
                tickLine={false}
                tickMargin={8}
                stroke={theme.colors.grey}
                domain={[0, roundUpToScale]}
                tickFormatter={formatDollarsToReadableValue}
                className="text-xs"
              />

              <YAxis
                type="category"
                dataKey="symbol"
                axisLine={false}
                tickLine={false}
                tickMargin={8}
                width={marketLabelAxisWidthPx}
                tick={<MarketLabelAxisTick />}
                interval={0}
                stroke={theme.colors.grey}
                className="text-xs"
              />

              <Tooltip
                position={tooltipPosition}
                cursor={{ fill: theme.colors.lightGrey, fillOpacity: 0.1 }}
                content={<DistributionTooltip />}
              />

              <Bar dataKey="valueDollars" radius={[0, 4, 4, 0]}>
                {chartData.map(datum => (
                  <Cell
                    key={datum.marketAddress}
                    fill={
                      datum.marketAddress === OTHERS_KEY
                        ? theme.colors.grey
                        : colorByMarket[datum.marketAddress] ?? theme.colors.red
                    }
                  />
                ))}
              </Bar>
            </RCBarChart>
          </ResponsiveContainer>
        </ChartContent>
      </div>
    </Card>
  );
};
