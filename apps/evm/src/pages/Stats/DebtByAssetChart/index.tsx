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
import { BAR_ROW_HEIGHT_PX, X_AXIS_HEIGHT_PX } from '../constants';
import { formatDollarsToReadableValue } from '../formatDollarsToReadableValue';
import { useBarTooltipPosition } from '../useBarTooltipPosition';
import { useGetMarketLabel } from '../useGetMarketLabel';
import { useMarketLabelAxisWidth } from '../useMarketLabelAxisWidth';
import { DebtTooltip } from './DebtTooltip';
import { buildChartData } from './buildChartData';
import { TOP_COLLATERAL_ASSET_COUNT } from './constants';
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
  const marketLabelAxisWidthPx = useMarketLabelAxisWidth();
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
        topCount: side === 'collateral' ? TOP_COLLATERAL_ASSET_COUNT : undefined,
      }),
    [data, side, getMarketLabel, othersLabel],
  );

  const chartHeightPx = chartData.length * BAR_ROW_HEIGHT_PX + X_AXIS_HEIGHT_PX;

  return (
    <Card className="p-4 sm:p-6">
      <div className="mb-4">
        <h2 className="text-lg">{t(`${translationKeyPrefix}.title`)}</h2>
        <p className="text-b1r text-secondary">{t('statsPage.collateral.backedDebtOnly')}</p>
        <UpdatedAtLabel asOf={data?.asOf} />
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
          <ResponsiveContainer>
            <RCBarChart
              data={chartData}
              layout="vertical"
              margin={{ top: 0, left: 0, right: 24, bottom: 0 }}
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
