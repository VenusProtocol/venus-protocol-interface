import { theme } from '@venusprotocol/ui';
import BigNumber from 'bignumber.js';
import { useTranslation } from 'libs/translations';
import { useMemo } from 'react';
import { Cell, Pie, PieChart as RCPieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { ChartLegend } from '../../../ChartLegend';
import { useMarketColors } from '../../../useMarketColors';
import type { StablecoinDebtRow } from '../types';
import { DonutTooltip } from './DonutTooltip';
import { buildDonutRows } from './buildDonutRows';

export interface StablecoinDebtDonutProps {
  rows: StablecoinDebtRow[];
}

export const StablecoinDebtDonut: React.FC<StablecoinDebtDonutProps> = ({ rows }) => {
  const { t } = useTranslation();

  const donutRows = useMemo(
    () => buildDonutRows({ rows, othersLabel: t('statsPage.historicalMarketChart.others') }),
    [rows, t],
  );
  const marketAddresses = useMemo(() => rows.map(row => row.marketAddress), [rows]);
  const { colorByMarket } = useMarketColors(marketAddresses);

  const totalStablecoinDebtDollars = useMemo(
    () => donutRows.reduce((sum, row) => sum + row.stablecoinDebtDollars, 0),
    [donutRows],
  );

  return (
    <div className="flex flex-col items-center gap-4 xl:flex-row xl:gap-6">
      <div className="h-80 w-full min-w-0 xl:flex-1">
        <ResponsiveContainer>
          <RCPieChart>
            <Pie
              data={donutRows}
              dataKey="stablecoinDebtDollars"
              nameKey="label"
              innerRadius="55%"
              outerRadius="85%"
              stroke="none"
              isAnimationActive={false}
            >
              {donutRows.map(row => (
                <Cell
                  key={row.marketAddress}
                  fill={colorByMarket[row.marketAddress] ?? theme.colors.grey}
                />
              ))}
            </Pie>

            <Tooltip
              content={<DonutTooltip totalStablecoinDebtDollars={totalStablecoinDebtDollars} />}
            />
          </RCPieChart>
        </ResponsiveContainer>
      </div>

      <ChartLegend
        className="grid w-full grid-cols-2 gap-x-6 md:max-w-xl md:grid-cols-3 lg:max-w-none lg:grid-cols-2 xl:w-46 xl:shrink-0 xl:grid-cols-1"
        items={donutRows.map(row => ({
          key: row.marketAddress,
          label: row.label,
          color: colorByMarket[row.marketAddress] ?? theme.colors.grey,
          value: `${new BigNumber(
            (row.stablecoinDebtDollars / totalStablecoinDebtDollars) * 100,
          ).toFormat(2)}%`,
        }))}
      />
    </div>
  );
};
