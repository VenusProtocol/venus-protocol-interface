import { theme } from '@venusprotocol/ui';
import type { ApiRiskDashboardDrawdownPoint } from 'clients/api';
import { ChartYAxisTick } from 'components';
import { DRAWDOWN_TICKS, MAX_DRAWDOWN_PERCENTAGE } from 'containers/DrawdownControls/constants';
import { useTranslation } from 'libs/translations';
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
import { ChartLegend } from '../../ChartLegend';
import { formatDollarsToReadableValue } from '../../formatDollarsToReadableValue';
import type { RiskDefinition } from '../getDrawdownFigures';
import { CurveTooltip } from './CurveTooltip';
import { buildCurveData } from './buildCurveData';
import type { CurveDatum } from './types';

interface CurveLine {
  dataKey: keyof CurveDatum;
  label: string;
  color: string;
}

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
  const { t } = useTranslation();
  const curveData = useMemo(() => buildCurveData(points, definition), [points, definition]);

  const hasEligibleCollateral = curveData.some(datum => datum.eligibleCollateralDollars !== null);

  const eligibleLine: CurveLine = {
    dataKey: 'eligibleCollateralDollars',
    label: t('statsPage.risk.affectedWallets.buckets.eligible'),
    color: theme.colors.red,
  };
  const nearMissLine: CurveLine = {
    dataKey: 'nearMissCollateralDollars',
    label: t('statsPage.risk.affectedWallets.buckets.nearMiss'),
    color: theme.colors.blue,
  };
  const collateralAtRiskLine: CurveLine = {
    dataKey: 'collateralAtRiskDollars',
    label: t('statsPage.risk.collateralAtRisk'),
    color: theme.colors.red,
  };
  const venusCurveLines = hasEligibleCollateral ? [eligibleLine, nearMissLine] : [nearMissLine];
  const curveLines = definition === 'calibrated' ? [collateralAtRiskLine] : venusCurveLines;

  return (
    <div className="flex flex-col gap-4 w-full h-full">
      <ChartLegend
        items={curveLines.map(({ dataKey, label, color }) => ({ key: dataKey, label, color }))}
      />

      <div className="flex-1 min-h-0">
        <ResponsiveContainer className="[&_.recharts-surface]:overflow-visible">
          <RCLineChart data={curveData} margin={{ top: 16, left: 0, right: 16, bottom: 0 }}>
            <CartesianGrid stroke={theme.colors.lightGrey} strokeOpacity={0.3} vertical={false} />

            <XAxis
              dataKey="drawdownPercentage"
              type="number"
              interval="equidistantPreserveStart"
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
              tick={({ payload, y }) => (
                <ChartYAxisTick value={formatDollarsToReadableValue(payload.value)} y={y} />
              )}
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

            {curveLines.map(({ dataKey, color }) => (
              <Line
                key={dataKey}
                dataKey={dataKey}
                stroke={color}
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
            ))}
          </RCLineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
