import { theme } from '@venusprotocol/ui';
import { useMemo } from 'react';
import { Cell, Pie, PieChart as RCPieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { useMarketColors } from '../../../useMarketColors';
import type { StablecoinDebtRow } from '../types';
import { DonutTooltip } from './DonutTooltip';

export interface StablecoinDebtDonutProps {
  rows: StablecoinDebtRow[];
}

export const StablecoinDebtDonut: React.FC<StablecoinDebtDonutProps> = ({ rows }) => {
  const sortedRows = useMemo(
    () => [...rows].sort((a, b) => b.stablecoinDebtDollars - a.stablecoinDebtDollars),
    [rows],
  );
  const marketAddresses = useMemo(() => sortedRows.map(row => row.marketAddress), [sortedRows]);
  const { colorByMarket } = useMarketColors(marketAddresses);

  const totalStablecoinDebtDollars = useMemo(
    () => rows.reduce((sum, row) => sum + row.stablecoinDebtDollars, 0),
    [rows],
  );

  return (
    <div className="w-full h-80">
      <ResponsiveContainer>
        <RCPieChart>
          <Pie
            data={sortedRows}
            dataKey="stablecoinDebtDollars"
            nameKey="label"
            innerRadius="55%"
            outerRadius="85%"
            stroke="none"
            isAnimationActive={false}
          >
            {sortedRows.map(row => (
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
  );
};
