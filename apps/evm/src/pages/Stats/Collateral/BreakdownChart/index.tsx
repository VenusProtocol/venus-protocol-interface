import { theme } from '@venusprotocol/ui';
import {
  Bar,
  CartesianGrid,
  LabelList,
  BarChart as RCBarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatPercentageToReadableValue } from 'utilities';
import { MarketLabelAxisTick } from '../../MarketLabelAxisTick';
import { BAR_ROW_HEIGHT_PX, X_AXIS_HEIGHT_PX } from '../../constants';
import { useBarTooltipPosition } from '../../useBarTooltipPosition';
import { useMarketLabelAxisWidth } from '../../useMarketLabelAxisWidth';
import type { BreakdownRow } from '../types';
import { BreakdownTooltip } from './BreakdownTooltip';
import { ShareLabel } from './ShareLabel';

export interface BreakdownChartProps {
  rows: BreakdownRow[];
}

export const BreakdownChart: React.FC<BreakdownChartProps> = ({ rows }) => {
  const marketLabelAxisWidthPx = useMarketLabelAxisWidth();
  const tooltipPosition = useBarTooltipPosition();
  const chartHeightPx = rows.length * BAR_ROW_HEIGHT_PX + X_AXIS_HEIGHT_PX;

  return (
    <div className="w-full" style={{ height: `${chartHeightPx}px` }}>
      <ResponsiveContainer>
        <RCBarChart
          data={rows}
          layout="vertical"
          margin={{ top: 0, left: 0, right: 56, bottom: 0 }}
        >
          <CartesianGrid stroke={theme.colors.lightGrey} strokeOpacity={0.3} horizontal={false} />

          <XAxis
            type="number"
            interval="equidistantPreserveStart"
            dataKey="share"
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
            content={<BreakdownTooltip />}
          />

          <Bar dataKey="share" fill={theme.colors.blue} radius={[0, 4, 4, 0]}>
            <LabelList dataKey="share" content={<ShareLabel />} />
          </Bar>
        </RCBarChart>
      </ResponsiveContainer>
    </div>
  );
};
