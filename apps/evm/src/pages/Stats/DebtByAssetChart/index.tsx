import { theme } from '@venusprotocol/ui';
import { useGetRiskDashboardCollateralAttribution } from 'clients/api';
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
import { OTHERS_KEY } from '../HistoricalMarketChart/constants';
import { MarketLabelAxisTick } from '../MarketLabelAxisTick';
import { UpdatedAtLabel } from '../UpdatedAtLabel';
import { BAR_CHART_MARGIN, TOP_ASSET_COUNT } from '../constants';
import { formatDollarsToReadableValue } from '../formatDollarsToReadableValue';
import { useBarChartHeightPx } from '../useBarChartHeightPx';
import { useBarTooltipPosition } from '../useBarTooltipPosition';
import { useGetMarketLabel } from '../useGetMarketLabel';
import { useMarketLabelAxisWidth } from '../useMarketLabelAxisWidth';
import { DebtTooltip } from './DebtTooltip';
import { buildChartData } from './buildChartData';
import type { DebtByAssetSide } from './types';

// t('statsPage.debtByBorrowedAsset.title')
// t('statsPage.debtByBorrowedAsset.unavailable')
// t('statsPage.debtByBorrowedAsset.noData')
// t('statsPage.debtByCollateralAsset.title')
// t('statsPage.debtByCollateralAsset.unavailable')
// t('statsPage.debtByCollateralAsset.noData')
const TRANSLATION_KEY_PREFIX: Record<DebtByAssetSide, string> = {
  borrowed: 'statsPage.debtByBorrowedAsset',
  collateral: 'statsPage.debtByCollateralAsset',
};

export interface DebtByAssetChartProps {
  side: DebtByAssetSide;
}

export const DebtByAssetChart: React.FC<DebtByAssetChartProps> = ({ side }) => {
  const tooltipPosition = useBarTooltipPosition();
  const { t } = useTranslation();
  const { data, isLoading, isError } = useGetRiskDashboardCollateralAttribution();
  const getMarketLabel = useGetMarketLabel();

  const othersLabel = t('statsPage.historicalMarketChart.others');
  const translationKeyPrefix = TRANSLATION_KEY_PREFIX[side];

  const chartData = useMemo(
    () =>
      buildChartData({
        markets: (side === 'borrowed' ? data?.debtMarkets : data?.collateralMarkets) ?? [],
        getMarketLabel,
        othersLabel,
        topCount: TOP_ASSET_COUNT,
      }),
    [data, side, getMarketLabel, othersLabel],
  );

  const labels = useMemo(() => chartData.map(datum => datum.label), [chartData]);
  const marketLabelAxisWidthPx = useMarketLabelAxisWidth(labels);
  const chartHeightPx = useBarChartHeightPx({ labels, isLoading });

  return (
    <Card className="p-4 sm:p-6">
      <div className="mb-4">
        <h2 className="text-lg">{t(`${translationKeyPrefix}.title`)}</h2>
        <p className="text-b1r text-secondary">{t('statsPage.collateral.backedDebtOnly')}</p>
        <UpdatedAtLabel asOf={data?.asOf} isLoading={isLoading} />
      </div>

      <div
        className="w-full min-h-64 flex items-center justify-center"
        style={{ height: `${chartHeightPx}px` }}
      >
        <ChartContent
          isLoading={isLoading}
          isUnavailable={isError || !data}
          unavailableMessage={t(`${translationKeyPrefix}.unavailable`)}
          isEmpty={chartData.length === 0}
          noDataMessage={t(`${translationKeyPrefix}.noData`)}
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
                tickFormatter={formatDollarsToReadableValue}
                className="text-xs"
              />

              <YAxis
                type="category"
                dataKey="label"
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
                content={<DebtTooltip />}
              />

              <Bar dataKey="attributedDebtDollars" radius={[0, 4, 4, 0]}>
                {chartData.map(datum => (
                  <Cell
                    key={datum.marketAddress}
                    fill={
                      datum.marketAddress === OTHERS_KEY ? theme.colors.grey : theme.colors.blue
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
