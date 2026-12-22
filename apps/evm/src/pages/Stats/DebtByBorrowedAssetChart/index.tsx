import { theme } from '@venusprotocol/ui';
import { useGetRiskDashboardCollateralAttribution } from 'clients/api';
import { Card } from 'components';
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
import { ChartContent } from '../ChartContent';
import { BAR_ROW_HEIGHT_PX, X_AXIS_HEIGHT_PX } from '../constants';
import { formatDollarsToReadableValue } from '../formatDollarsToReadableValue';
import { useGetTokenByMarketAddress } from '../useGetTokenByMarketAddress';
import { DebtTooltip } from './DebtTooltip';
import { buildChartData } from './buildChartData';

export const DebtByBorrowedAssetChart: React.FC = () => {
  const { t } = useTranslation();
  const { data, isLoading, isError } = useGetRiskDashboardCollateralAttribution();
  const getTokenByMarketAddress = useGetTokenByMarketAddress();

  const chartData = useMemo(
    () => buildChartData({ debtMarkets: data?.debtMarkets ?? [], getTokenByMarketAddress }),
    [data, getTokenByMarketAddress],
  );

  const chartHeightPx = chartData.length * BAR_ROW_HEIGHT_PX + X_AXIS_HEIGHT_PX;

  return (
    <Card className="p-4 sm:p-6">
      <h2 className="text-lg mb-4">{t('statsPage.debtByBorrowedAsset.title')}</h2>

      <div
        className="w-full min-h-64 flex items-center justify-center"
        style={{ height: `${chartHeightPx}px` }}
      >
        <ChartContent
          isLoading={isLoading}
          isUnavailable={isError || !data}
          unavailableMessage={t('statsPage.debtByBorrowedAsset.unavailable')}
          isEmpty={chartData.length === 0}
          noDataMessage={t('statsPage.debtByBorrowedAsset.noData')}
        >
          <ResponsiveContainer>
            <RCBarChart
              data={chartData}
              layout="vertical"
              margin={{ top: 0, left: 0, right: 16, bottom: 0 }}
            >
              <CartesianGrid
                stroke={theme.colors.lightGrey}
                strokeOpacity={0.3}
                horizontal={false}
              />

              <XAxis
                type="number"
                axisLine={false}
                tickLine={false}
                tickMargin={8}
                stroke={theme.colors.grey}
                tickFormatter={formatDollarsToReadableValue}
                className="text-xs"
              />

              <YAxis
                type="category"
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tickMargin={8}
                width={88}
                interval={0}
                stroke={theme.colors.grey}
                className="text-xs"
              />

              <Tooltip
                cursor={{ fill: theme.colors.lightGrey, fillOpacity: 0.1 }}
                content={<DebtTooltip />}
              />

              <Bar dataKey="attributedDebtDollars" fill={theme.colors.blue} radius={[0, 4, 4, 0]} />
            </RCBarChart>
          </ResponsiveContainer>
        </ChartContent>
      </div>
    </Card>
  );
};
