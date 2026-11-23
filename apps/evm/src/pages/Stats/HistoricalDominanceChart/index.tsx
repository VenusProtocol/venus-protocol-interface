import { theme } from '@venusprotocol/ui';
import { useGetRiskDashboardMarketSnapshots } from 'clients/api';
import { Card } from 'components';
import { useTranslation } from 'libs/translations';
import { useMemo } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart as RCLineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartContent } from '../ChartContent';
import { convertCentsToDollars } from '../convertCentsToDollars';
import { formatDateLabel } from '../formatDateLabel';
import type { Metric } from '../types';
import { DominanceTooltip } from './DominanceTooltip';
import { formatRatioPercent } from './formatRatioPercent';
import type { ChartDatum } from './types';

export interface HistoricalDominanceChartProps {
  metric: Metric;
}

export const HistoricalDominanceChart: React.FC<HistoricalDominanceChartProps> = ({ metric }) => {
  const { t, language } = useTranslation();
  const { data, isLoading, isError } = useGetRiskDashboardMarketSnapshots({ kind: 'year' });

  const chartData = useMemo<ChartDatum[]>(() => {
    if (!data) {
      return [];
    }
    const points: ChartDatum[] = [];
    for (const slot of data.series) {
      const supply = convertCentsToDollars(slot.totalSupplyUsdCents);
      const borrows = convertCentsToDollars(slot.totalBorrowsUsdCents);
      const liquidity = supply - borrows;
      if (liquidity <= 0) {
        continue;
      }
      const numerator = metric === 'supply' ? supply : borrows;
      points.push({
        timestamp: new Date(slot.blockTimestamp).getTime(),
        blockNumber: slot.blockNumber,
        ratio: numerator / liquidity,
      });
    }
    return points;
  }, [data, metric]);

  // t('statsPage.historicalDominance.supply.title')
  // t('statsPage.historicalDominance.supply.unavailable')
  // t('statsPage.historicalDominance.supply.noData')
  // t('statsPage.historicalDominance.supply.ratioLabel')
  // t('statsPage.historicalDominance.borrows.title')
  // t('statsPage.historicalDominance.borrows.unavailable')
  // t('statsPage.historicalDominance.borrows.noData')
  // t('statsPage.historicalDominance.borrows.ratioLabel')
  const title = t(`statsPage.historicalDominance.${metric}.title`);
  const unavailableMessage = t(`statsPage.historicalDominance.${metric}.unavailable`);
  const noDataMessage = t(`statsPage.historicalDominance.${metric}.noData`);
  const ratioLabel = t(`statsPage.historicalDominance.${metric}.ratioLabel`);
  const lineColor = metric === 'supply' ? theme.colors.blue : theme.colors.red;

  return (
    <Card className="p-4 sm:p-6">
      <h2 className="text-lg mb-4">{title}</h2>

      <div className="w-full h-100 flex items-center justify-center">
        <ChartContent
          isLoading={isLoading}
          isUnavailable={isError || !data}
          unavailableMessage={unavailableMessage}
          isEmpty={chartData.length === 0}
          noDataMessage={noDataMessage}
        >
          <ResponsiveContainer>
            <RCLineChart data={chartData} margin={{ top: 16, left: 0, right: 8, bottom: 0 }}>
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
                    {formatRatioPercent(payload.value)}
                  </text>
                )}
              />

              <Tooltip
                cursor={{ stroke: theme.colors.lightGrey, strokeOpacity: 0.5 }}
                content={<DominanceTooltip ratioLabel={ratioLabel} />}
              />

              <Line
                dataKey="ratio"
                stroke={lineColor}
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
            </RCLineChart>
          </ResponsiveContainer>
        </ChartContent>
      </div>
    </Card>
  );
};
