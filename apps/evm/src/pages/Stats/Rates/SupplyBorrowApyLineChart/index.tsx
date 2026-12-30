import { theme } from '@venusprotocol/ui';
import { ChartYAxisTick } from 'components';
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
import { formatDateLabel } from '../../formatDateLabel';
import { RatesTooltip } from './RatesTooltip';
import { formatApyAxisTick } from './formatApyAxisTick';
import type { SupplyBorrowApyDatum } from './types';

export interface SupplyBorrowApyLineChartProps {
  data: SupplyBorrowApyDatum[];
}

export const SupplyBorrowApyLineChart: React.FC<SupplyBorrowApyLineChartProps> = ({ data }) => {
  const { language } = useTranslation();

  return (
    <ResponsiveContainer className="[&_.recharts-surface]:overflow-visible">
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
          className="text-xs"
        />

        <YAxis
          axisLine={false}
          tickLine={false}
          tickMargin={8}
          width={72}
          stroke={theme.colors.grey}
          tick={({ payload, y }) => (
            <ChartYAxisTick value={formatApyAxisTick(payload.value)} y={y} />
          )}
          className="text-xs"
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
