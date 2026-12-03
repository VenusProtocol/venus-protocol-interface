import { theme } from '@venusprotocol/ui';
import { DRAWDOWN_TICKS, MAX_DRAWDOWN_PERCENTAGE } from 'containers/DrawdownControls/constants';
import { useMemo } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart as RCLineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatCentsToReadableValue } from 'utilities';
import { buildCurveData } from '../buildCurveData';
import type { StressRow } from '../types';
import { StressTooltip } from './StressTooltip';
import { LINE_COLORS } from './constants';

export interface StressCurveChartProps {
  coveredRows: StressRow[];
  markerDrawdownPercentage: number;
}

export const StressCurveChart: React.FC<StressCurveChartProps> = ({
  coveredRows,
  markerDrawdownPercentage,
}) => {
  const curveData = useMemo(() => buildCurveData(coveredRows), [coveredRows]);

  return (
    <ResponsiveContainer>
      <RCLineChart data={curveData} margin={{ top: 16, left: 0, right: 16, bottom: 0 }}>
        <CartesianGrid stroke={theme.colors.lightGrey} strokeOpacity={0.3} vertical={false} />

        <XAxis
          dataKey="drawdownPercentage"
          type="number"
          domain={[0, MAX_DRAWDOWN_PERCENTAGE]}
          ticks={DRAWDOWN_TICKS}
          axisLine={false}
          tickLine={false}
          tickMargin={8}
          stroke={theme.colors.grey}
          tickFormatter={(drawdownPercentage: number) => `${drawdownPercentage}%`}
          className="text-xs"
        />

        <YAxis
          axisLine={false}
          tickLine={false}
          tickMargin={8}
          width={72}
          stroke={theme.colors.grey}
          tickFormatter={(cents: number) => formatCentsToReadableValue({ value: cents })}
          className="text-xs"
        />

        <Tooltip
          cursor={{ stroke: theme.colors.lightGrey, strokeOpacity: 0.5 }}
          content={<StressTooltip rows={coveredRows} />}
        />

        <ReferenceLine
          x={markerDrawdownPercentage}
          stroke={theme.colors.orange}
          strokeDasharray="4 4"
        />

        {coveredRows.map((row, index) => (
          <Line
            key={row.id}
            dataKey={row.id}
            stroke={LINE_COLORS[index % LINE_COLORS.length]}
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
        ))}
      </RCLineChart>
    </ResponsiveContainer>
  );
};
