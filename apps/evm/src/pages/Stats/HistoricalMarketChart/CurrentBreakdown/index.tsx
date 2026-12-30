import { theme } from '@venusprotocol/ui';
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
import { MarketLabelAxisTick } from '../../MarketLabelAxisTick';
import { BAR_CHART_MARGIN } from '../../constants';
import { formatAbsoluteDollarsToReadableValue } from '../../formatAbsoluteDollarsToReadableValue';
import { useBarChartHeightPx } from '../../useBarChartHeightPx';
import { useBarTooltipPosition } from '../../useBarTooltipPosition';
import { useMarketLabelAxisWidth } from '../../useMarketLabelAxisWidth';
import type { BreakdownDatum } from '../types';
import { BreakdownTooltip } from './BreakdownTooltip';

export interface CurrentBreakdownProps {
  data: BreakdownDatum[];
  // Time of the daily point that gives the breakdown
  blockTimestamp: string;
}

export const CurrentBreakdown: React.FC<CurrentBreakdownProps> = ({ data, blockTimestamp }) => {
  const labels = useMemo(() => data.map(datum => datum.label), [data]);
  const marketLabelAxisWidthPx = useMarketLabelAxisWidth(labels);
  const chartHeightPx = useBarChartHeightPx({ labels });
  const tooltipPosition = useBarTooltipPosition();
  const { t } = useTranslation();

  return (
    <div className="mt-4">
      <h3 className="text-b1s mb-2">
        {t('statsPage.supplyBorrows.currentBreakdown', { date: new Date(blockTimestamp) })}
      </h3>

      <div className="w-full" style={{ height: `${chartHeightPx}px` }}>
        <ResponsiveContainer className="[&_.recharts-surface]:overflow-visible">
          <RCBarChart data={data} layout="vertical" margin={BAR_CHART_MARGIN}>
            <CartesianGrid stroke={theme.colors.lightGrey} strokeOpacity={0.3} horizontal={false} />

            <XAxis
              type="number"
              interval="equidistantPreserveStart"
              axisLine={false}
              tickLine={false}
              tickMargin={8}
              stroke={theme.colors.grey}
              tickFormatter={formatAbsoluteDollarsToReadableValue}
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

            <Bar dataKey="valueDollars" radius={[0, 4, 4, 0]} isAnimationActive={false}>
              {data.map(datum => (
                <Cell key={datum.marketAddress} fill={datum.color} />
              ))}
            </Bar>
          </RCBarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
