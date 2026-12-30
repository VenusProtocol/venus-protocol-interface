import { theme } from '@venusprotocol/ui';
import { useGetRiskDashboardTransactionsVolume } from 'clients/api';
import { Card, ChartYAxisTick } from 'components';
import { ChartContent } from 'containers/ChartContent';
import { useTranslation } from 'libs/translations';
import {
  Bar,
  CartesianGrid,
  BarChart as RCBarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatCentsToReadableValue } from 'utilities';
import { ChartLegend } from '../ChartLegend';
import { formatDayShort } from '../formatDayShort';
import { formatDollarsToReadableValue } from '../formatDollarsToReadableValue';
import { roundUpToScale } from '../roundUpToScale';
import { TransactionsVolumeTooltip } from './TransactionsVolumeTooltip';
import { buildChartData } from './buildChartData';
import { KINDS, KIND_COLOR, KIND_TRANSLATION_KEY } from './constants';

export interface TransactionsVolumeProps {
  days?: number;
}

export const TransactionsVolume: React.FC<TransactionsVolumeProps> = ({ days = 30 }) => {
  const { t, language } = useTranslation();
  const { data, isLoading, isError } = useGetRiskDashboardTransactionsVolume({ days });

  const chartData = data ? buildChartData(data.series) : [];

  return (
    <Card className="p-4 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
        <h2 className="text-lg">{t('statsPage.transactionsVolume.title')}</h2>
        {data && (
          <span className="text-b1r text-secondary">
            {t('statsPage.transactionsVolume.subtitle', {
              days: data.days,
              total: formatCentsToReadableValue({ value: data.totalUsdCents }),
            })}
          </span>
        )}
      </div>

      <ChartLegend
        className="mb-4"
        items={KINDS.map(kind => ({
          key: kind,
          label: t(KIND_TRANSLATION_KEY[kind]),
          color: KIND_COLOR[kind],
        }))}
      />

      <div className="w-full h-100 flex items-center justify-center">
        <ChartContent
          isLoading={isLoading}
          isUnavailable={isError || !data}
          unavailableMessage={t('statsPage.transactionsVolume.unavailable')}
        >
          <ResponsiveContainer className="[&_.recharts-surface]:overflow-visible">
            <RCBarChart data={chartData} margin={{ top: 20, left: 0, right: 8, bottom: 0 }}>
              <CartesianGrid stroke={theme.colors.lightGrey} strokeOpacity={0.3} vertical={false} />

              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tickFormatter={(day: string) =>
                  formatDayShort({ day, languageTag: language.bcp47Tag })
                }
                stroke={theme.colors.grey}
                tickMargin={8}
                className="text-xs"
              />

              <YAxis
                axisLine={false}
                tickLine={false}
                tickMargin={8}
                width={72}
                stroke={theme.colors.grey}
                domain={[0, roundUpToScale]}
                tick={({ payload, y }) => (
                  <ChartYAxisTick value={formatDollarsToReadableValue(payload.value)} y={y} />
                )}
                className="text-xs"
              />

              <Tooltip
                cursor={{ fill: theme.colors.lightGrey, fillOpacity: 0.1 }}
                content={<TransactionsVolumeTooltip />}
              />

              {KINDS.map(kind => (
                <Bar
                  key={kind}
                  dataKey={kind}
                  stackId="vol"
                  fill={KIND_COLOR[kind]}
                  radius={kind === 'liquidate' ? [4, 4, 0, 0] : 0}
                />
              ))}
            </RCBarChart>
          </ResponsiveContainer>
        </ChartContent>
      </div>
    </Card>
  );
};
