import { theme } from '@venusprotocol/ui';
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
import { BAR_ROW_HEIGHT_PX, X_AXIS_HEIGHT_PX } from '../../../constants';
import { useBarTooltipPosition } from '../../../useBarTooltipPosition';
import { useMarketLabelAxisWidth } from '../../../useMarketLabelAxisWidth';
import type { StablecoinDebtRow } from '../types';
import { ShareTooltip } from './ShareTooltip';

export interface NearLiquidationShareChartProps {
  rows: StablecoinDebtRow[];
}

export const NearLiquidationShareChart: React.FC<NearLiquidationShareChartProps> = ({ rows }) => {
  const marketLabelAxisWidthPx = useMarketLabelAxisWidth();
  const tooltipPosition = useBarTooltipPosition();
  const sortedRows = useMemo(
    () => [...rows].sort((a, b) => b.nearLiquidationShare - a.nearLiquidationShare),
    [rows],
  );

  const chartHeightPx = sortedRows.length * BAR_ROW_HEIGHT_PX + X_AXIS_HEIGHT_PX;

  return (
    <div className="w-full" style={{ height: `${chartHeightPx}px` }}>
      <ResponsiveContainer>
        <RCBarChart
          data={sortedRows}
          layout="vertical"
          margin={{ top: 0, left: 0, right: 16, bottom: 0 }}
        >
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
  );
};
