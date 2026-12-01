import { theme } from '@venusprotocol/ui';
import { useGetRiskDashboardMarketSnapshots } from 'clients/api';
import { Card } from 'components';
import { ChartContent } from 'containers/ChartContent';
import { useTranslation } from 'libs/translations';
import { useMemo, useState } from 'react';
import {
  Area,
  CartesianGrid,
  AreaChart as RCAreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CardHeader } from '../CardHeader';
import { HistoryPeriodButtonGroup } from '../HistoryPeriodButtonGroup';
import { DEFAULT_HISTORY_PERIOD_DAYS } from '../HistoryPeriodButtonGroup/constants';
import { convertCentsToDollars } from '../convertCentsToDollars';
import { filterSeriesByDays } from '../filterSeriesByDays';
import { formatAbsoluteDollarsToReadableValue } from '../formatAbsoluteDollarsToReadableValue';
import { formatDateLabel } from '../formatDateLabel';
import { roundUpToScale } from '../roundUpToScale';
import { LiquidityTooltip } from './LiquidityTooltip';
import type { ChartDatum } from './types';

export const HistoricalLiquidityChart: React.FC = () => {
  const { t } = useTranslation();
  const [days, setDays] = useState(DEFAULT_HISTORY_PERIOD_DAYS);
  const { data, isLoading, isError } = useGetRiskDashboardMarketSnapshots({ kind: 'year' });

  const chartData = useMemo<ChartDatum[]>(() => {
    if (!data) {
      return [];
    }
    return filterSeriesByDays({ series: data.series, days }).map(slot => {
      const supply = convertCentsToDollars(slot.totalSupplyUsdCents);
      const borrows = convertCentsToDollars(slot.totalBorrowsUsdCents);
      return {
        timestamp: new Date(slot.blockTimestamp).getTime(),
        blockNumber: slot.blockNumber,
        liquidity: supply - borrows,
      };
    });
  }, [data, days]);

  return (
    <Card className="p-4 sm:p-6">
      <CardHeader title={t('statsPage.historicalLiquidity.title')}>
        <HistoryPeriodButtonGroup days={days} onDaysChange={setDays} />
      </CardHeader>

      <div className="w-full h-100 flex items-center justify-center">
        <ChartContent
          isLoading={isLoading}
          isUnavailable={isError || !data}
          unavailableMessage={t('statsPage.historicalLiquidity.unavailable')}
          isEmpty={chartData.length === 0}
          noDataMessage={t('statsPage.historicalLiquidity.noData')}
        >
          <ResponsiveContainer>
            <RCAreaChart data={chartData} margin={{ top: 16, left: 0, right: 8, bottom: 0 }}>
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
                tickFormatter={formatDateLabel}
                tick={{ fill: theme.colors.grey, fontSize: 11 }}
              />

              <YAxis
                axisLine={false}
                tickLine={false}
                tickMargin={8}
                width={72}
                stroke={theme.colors.grey}
                domain={[0, roundUpToScale]}
                tick={({ payload, x, y }) => (
                  <text x={x} y={y} dy={4} textAnchor="end" fill={theme.colors.grey} fontSize={12}>
                    {formatAbsoluteDollarsToReadableValue(payload.value)}
                  </text>
                )}
              />

              <Tooltip
                cursor={{ stroke: theme.colors.lightGrey, strokeOpacity: 0.5 }}
                content={
                  <LiquidityTooltip
                    liquidityLabel={t('statsPage.historicalLiquidity.tooltipLabel')}
                  />
                }
              />

              <Area
                dataKey="liquidity"
                fill={theme.colors.green}
                fillOpacity={0.4}
                stroke={theme.colors.green}
                strokeWidth={2}
                isAnimationActive={false}
              />
            </RCAreaChart>
          </ResponsiveContainer>
        </ChartContent>
      </div>
    </Card>
  );
};
