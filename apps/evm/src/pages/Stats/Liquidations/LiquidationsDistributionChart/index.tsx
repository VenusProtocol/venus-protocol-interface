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
import { formatDollarsToReadableValue } from '../../formatDollarsToReadableValue';
import { roundUpToScale } from '../../roundUpToScale';
import { useGetMarketLabel } from '../../useGetMarketLabel';
import { useMarketColors } from '../../useMarketColors';
import { DistributionTooltip } from './DistributionTooltip';
import { buildChartData } from './buildChartData';

export interface LiquidationsDistributionChartProps {
  by: LiquidationsDistributionAxis;
  fromMs?: number;
}

export const LiquidationsDistributionChart: React.FC<LiquidationsDistributionChartProps> = ({
  by,
  fromMs,
}) => {
  const { t } = useTranslation();
  const { data, isLoading, isError } = useGetLiquidationsDistribution({ by, fromMs });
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

      <div className="w-full h-100 flex items-center justify-center">
        <ChartContent
          isLoading={isLoading}
          isUnavailable={isError || !data}
          unavailableMessage={t('statsPage.liquidations.distributionChart.unavailable')}
          isEmpty={chartData.length === 0}
          noDataMessage={t('statsPage.liquidations.distributionChart.noData')}
        >
          <ResponsiveContainer>
            <RCBarChart
              data={chartData}
              layout="vertical"
              margin={{ top: 8, left: 8, right: 24, bottom: 0 }}
            >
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
                width={136}
                stroke={theme.colors.grey}
                tick={{ fill: theme.colors.white, fontSize: 12 }}
              />

              <Tooltip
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
