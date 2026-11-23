import { theme } from '@venusprotocol/ui';
import {
  type LiquidationsDistributionAxis,
  useGetRiskDashboardLiquidationsDistribution,
} from 'clients/api';
import { Card } from 'components';
import { useGetVTokens } from 'libs/tokens/hooks/useGetVTokens';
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
import { getAddress } from 'viem';
import { ChartContent } from '../../ChartContent';
import { formatDollarsToReadableValue } from '../../formatDollarsToReadableValue';
import { roundUpToScale } from '../../roundUpToScale';
import { useMarketColors } from '../../useMarketColors';
import { DistributionTooltip } from './DistributionTooltip';
import { buildChartData } from './buildChartData';

export interface LiquidationsDistributionChartProps {
  days: number;
  by: LiquidationsDistributionAxis;
}

export const LiquidationsDistributionChart: React.FC<LiquidationsDistributionChartProps> = ({
  days,
  by,
}) => {
  const { t } = useTranslation();
  const vTokens = useGetVTokens();
  const { data, isLoading, isError } = useGetRiskDashboardLiquidationsDistribution({ days, by });
  const { colorByMarket } = useMarketColors();

  const symbolByMarket = useMemo(() => {
    const map = new Map<string, string>();
    for (const vToken of vTokens) {
      map.set(getAddress(vToken.address), vToken.underlyingToken.symbol);
    }
    return map;
  }, [vTokens]);

  const chartData = useMemo(
    () => (data ? buildChartData(data.rows, symbolByMarket) : []),
    [data, symbolByMarket],
  );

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
                width={72}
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
                    fill={colorByMarket[datum.marketAddress] ?? theme.colors.red}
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
