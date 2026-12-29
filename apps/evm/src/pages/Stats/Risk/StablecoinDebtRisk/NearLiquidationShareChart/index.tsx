import { theme } from '@venusprotocol/ui';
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
import { formatPercentageToReadableValue } from 'utilities';
import { MarketLabelAxisTick } from '../../../MarketLabelAxisTick';
import { BAR_CHART_MARGIN, TOP_ASSET_COUNT } from '../../../constants';
import { useBarChartHeightPx } from '../../../useBarChartHeightPx';
import { useBarTooltipPosition } from '../../../useBarTooltipPosition';
import { useMarketLabelAxisWidth } from '../../../useMarketLabelAxisWidth';
import type { StablecoinDebtRow } from '../types';
import { ShareTooltip } from './ShareTooltip';

export interface NearLiquidationShareChartProps {
  rows: StablecoinDebtRow[];
}

export const NearLiquidationShareChart: React.FC<NearLiquidationShareChartProps> = ({ rows }) => {
  const { t } = useTranslation();
  const topRows = useMemo(
    () =>
      [...rows]
        .sort((a, b) => b.nearLiquidationShare - a.nearLiquidationShare)
        .slice(0, TOP_ASSET_COUNT),
    [rows],
  );
  const labels = useMemo(() => topRows.map(row => row.label), [topRows]);
  const marketLabelAxisWidthPx = useMarketLabelAxisWidth(labels);
  const chartHeightPx = useBarChartHeightPx({ labels });
  const tooltipPosition = useBarTooltipPosition();

  return (
    <>
      <div className="w-full" style={{ height: `${chartHeightPx}px` }}>
        <ResponsiveContainer className="[&_.recharts-surface]:overflow-visible">
          <RCBarChart data={topRows} layout="vertical" margin={BAR_CHART_MARGIN}>
            <CartesianGrid stroke={theme.colors.lightGrey} strokeOpacity={0.3} horizontal={false} />

            <XAxis
              type="number"
              interval="equidistantPreserveStart"
              dataKey="nearLiquidationShare"
              domain={[0, 1]}
              axisLine={false}
              tickLine={false}
              tickMargin={8}
              stroke={theme.colors.grey}
              tickFormatter={(share: number) => formatPercentageToReadableValue(share * 100)}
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
              content={<ShareTooltip />}
            />

            <Bar dataKey="nearLiquidationShare" fill={theme.colors.orange} radius={[0, 4, 4, 0]} />
          </RCBarChart>
        </ResponsiveContainer>
      </div>

      {rows.length > topRows.length && (
        <p className="text-b2r text-secondary mt-3">
          {t('statsPage.risk.stablecoinDebtRisk.topOfCount', {
            topCount: topRows.length,
            totalCount: rows.length,
          })}
        </p>
      )}
    </>
  );
};
