import { theme } from '@venusprotocol/ui';
import type { ApiRiskDashboardDrawdownPoint } from 'clients/api';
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
import { formatDollarsToReadableValue } from '../../formatDollarsToReadableValue';
import type { RiskDefinition } from '../getDrawdownFigures';
import { CurveTooltip } from './CurveTooltip';
import { buildCurveData } from './buildCurveData';

export interface CollateralAtRiskCurveProps {
  points: ApiRiskDashboardDrawdownPoint[];
  markerDrawdownPercentage?: number;
  definition?: RiskDefinition;
}

export const CollateralAtRiskCurve: React.FC<CollateralAtRiskCurveProps> = ({
  points,
  markerDrawdownPercentage,
  definition = 'venus',
}) => {
  const curveData = useMemo(() => buildCurveData(points, definition), [points, definition]);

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
          tickFormatter={formatDollarsToReadableValue}
          className="text-xs"
        />

        <Tooltip
          cursor={{ stroke: theme.colors.lightGrey, strokeOpacity: 0.5 }}
          content={<CurveTooltip />}
        />

        {markerDrawdownPercentage !== undefined && (
          <ReferenceLine
            x={markerDrawdownPercentage}
            stroke={theme.colors.orange}
            strokeDasharray="4 4"
          />
        )}

        <Line
          dataKey="collateralAtRiskDollars"
          stroke={theme.colors.blue}
          strokeWidth={2}
          dot={false}
          isAnimationActive={false}
        />
      </RCLineChart>
    </ResponsiveContainer>
  );
};
