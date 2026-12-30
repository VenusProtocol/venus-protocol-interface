import { theme } from '@venusprotocol/ui';
import { useTranslation } from 'libs/translations';
import { useMemo } from 'react';
import {
  Bar,
  CartesianGrid,
  Cell,
  LabelList,
  BarChart as RCBarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatPercentageToReadableValue } from 'utilities';
import { OTHERS_KEY } from '../../HistoricalMarketChart/constants';
import { MarketLabelAxisTick } from '../../MarketLabelAxisTick';
import { BAR_CHART_MARGIN } from '../../constants';
import { useBarChartHeightPx } from '../../useBarChartHeightPx';
import { useBarTooltipPosition } from '../../useBarTooltipPosition';
import { useMarketLabelAxisWidth } from '../../useMarketLabelAxisWidth';
import type { BreakdownRow } from '../types';
import { BreakdownTooltip } from './BreakdownTooltip';
import { ShareLabel } from './ShareLabel';
import { groupBreakdownRows } from './groupBreakdownRows';

const SHARE_LABEL_SPACE_PX = 32;

export interface BreakdownChartProps {
  rows: BreakdownRow[];
}

export const BreakdownChart: React.FC<BreakdownChartProps> = ({ rows }) => {
  const { t } = useTranslation();
  const othersLabel = t('statsPage.historicalMarketChart.others');
  const chartRows = useMemo(() => groupBreakdownRows({ rows, othersLabel }), [rows, othersLabel]);
  const labels = useMemo(() => chartRows.map(row => row.label), [chartRows]);
  const marketLabelAxisWidthPx = useMarketLabelAxisWidth(labels);
  const chartHeightPx = useBarChartHeightPx({ labels });
  const tooltipPosition = useBarTooltipPosition();

  return (
    <div className="w-full" style={{ height: `${chartHeightPx}px` }}>
      <ResponsiveContainer className="[&_.recharts-surface]:overflow-visible">
        <RCBarChart
          data={chartRows}
          layout="vertical"
          margin={{ ...BAR_CHART_MARGIN, right: BAR_CHART_MARGIN.right + SHARE_LABEL_SPACE_PX }}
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

          <Bar dataKey="share" radius={[0, 4, 4, 0]}>
            {chartRows.map(row => (
              <Cell
                key={row.marketAddress}
                fill={row.marketAddress === OTHERS_KEY ? theme.colors.grey : theme.colors.blue}
              />
            ))}
            <LabelList dataKey="share" content={<ShareLabel />} />
          </Bar>
        </RCBarChart>
      </ResponsiveContainer>
    </div>
  );
};
