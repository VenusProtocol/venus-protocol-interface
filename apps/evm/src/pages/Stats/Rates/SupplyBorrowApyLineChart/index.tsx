import { theme } from '@venusprotocol/ui';
import { useTranslation } from 'libs/translations';
import {
  CartesianGrid,
  Line,
  LineChart as RCLineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatPercentageToReadableValue } from 'utilities';
import { formatDateLabel } from '../../formatDateLabel';
import { RatesTooltip } from './RatesTooltip';
import type { SupplyBorrowApyDatum } from './types';

export interface SupplyBorrowApyLineChartProps {
  data: SupplyBorrowApyDatum[];
}

export const SupplyBorrowApyLineChart: React.FC<SupplyBorrowApyLineChartProps> = ({ data }) => {
  const { language } = useTranslation();

  return (
    <ResponsiveContainer>
      <RCLineChart data={data} margin={{ top: 16, left: 0, right: 8, bottom: 0 }}>
        <CartesianGrid stroke={theme.colors.lightGrey} strokeOpacity={0.3} vertical={false} />

        <XAxis
          dataKey="timestamp"
          type="number"
          domain={['dataMin', 'dataMax']}
          scale="time"
          axisLine={false}
          tickLine={false}
          tickMargin={8}
          minTickGap={64}
          stroke={theme.colors.grey}
          tickFormatter={(timestampMs: number) =>
            formatDateLabel({ timestampMs, languageTag: language.bcp47Tag })
          }
          tick={{ fill: theme.colors.grey, fontSize: 11 }}
        />

        <YAxis
          axisLine={false}
          tickLine={false}
          tickMargin={8}
          width={72}
          stroke={theme.colors.grey}
          tick={({ payload, x, y }) => (
            <text x={x} y={y} dy={4} textAnchor="end" fill={theme.colors.grey} fontSize={12}>
              {formatPercentageToReadableValue(payload.value)}
            </text>
          )}
        />

        <Tooltip
          cursor={{ stroke: theme.colors.lightGrey, strokeOpacity: 0.5 }}
          content={<RatesTooltip />}
        />

        <Line
          dataKey="supplyApyPercentage"
          stroke={theme.colors.blue}
          strokeWidth={2}
          dot={false}
          isAnimationActive={false}
        />
        <Line
          dataKey="borrowApyPercentage"
          stroke={theme.colors.red}
          strokeWidth={2}
          dot={false}
          isAnimationActive={false}
        />
      </RCLineChart>
    </ResponsiveContainer>
  );
};
