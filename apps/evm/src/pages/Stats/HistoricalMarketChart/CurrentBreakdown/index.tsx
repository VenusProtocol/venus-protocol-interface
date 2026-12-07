import { theme } from '@venusprotocol/ui';
import { useTranslation } from 'libs/translations';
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
import { formatAbsoluteDollarsToReadableValue } from '../../formatAbsoluteDollarsToReadableValue';
import { useBarTooltipPosition } from '../../useBarTooltipPosition';
import { useMarketLabelAxisWidth } from '../../useMarketLabelAxisWidth';
import type { BreakdownDatum } from '../types';
import { BreakdownTooltip } from './BreakdownTooltip';
import { BREAKDOWN_ROW_HEIGHT_PX, BREAKDOWN_X_AXIS_HEIGHT_PX } from './constants';

export interface CurrentBreakdownProps {
  data: BreakdownDatum[];
  // Time of the daily point that gives the breakdown
  blockTimestamp: string;
}

export const CurrentBreakdown: React.FC<CurrentBreakdownProps> = ({ data, blockTimestamp }) => {
  const marketLabelAxisWidthPx = useMarketLabelAxisWidth();
  const tooltipPosition = useBarTooltipPosition();
  const { t } = useTranslation();
  const chartHeightPx = data.length * BREAKDOWN_ROW_HEIGHT_PX + BREAKDOWN_X_AXIS_HEIGHT_PX;

  return (
    <div className="mt-4">
      <p className="text-b2r text-secondary mb-2">
        {t('statsPage.supplyBorrows.currentBreakdown', { date: new Date(blockTimestamp) })}
      </p>

      <div className="w-full" style={{ height: `${chartHeightPx}px` }}>
        <ResponsiveContainer>
          <RCBarChart
            data={data}
            layout="vertical"
            margin={{ top: 0, left: 0, right: 24, bottom: 0 }}
          >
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
