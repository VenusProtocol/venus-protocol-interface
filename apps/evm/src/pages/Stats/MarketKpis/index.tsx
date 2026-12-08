import BigNumber from 'bignumber.js';
import {
  useGetRiskDashboardMarketAggregates,
  useGetRiskDashboardMarketSnapshots,
} from 'clients/api';
import { Card, Cell, Spinner } from 'components';
import { useTranslation } from 'libs/translations';
import { formatCentsToReadableValue, formatPercentageToReadableValue } from 'utilities';
import { KpiChange } from './KpiChange';
import { calculateChangePercentage } from './calculateChangePercentage';

export const MarketKpis: React.FC = () => {
  const { t } = useTranslation();
  const { data, isLoading, isError } = useGetRiskDashboardMarketAggregates();
  // The month series starts 30 days before its latest point
  const { data: monthSnapshotsData } = useGetRiskDashboardMarketSnapshots({ kind: 'month' });

  if (isLoading) {
    return <Spinner />;
  }

  if (isError || !data) {
    return <p className="text-secondary">{t('statsPage.marketKpis.unavailable')}</p>;
  }

  const lastMonthSlot = monthSnapshotsData?.series[0];
  const lastMonthLiquidityUsdCents =
    lastMonthSlot &&
    new BigNumber(lastMonthSlot.totalSupplyUsdCents)
      .minus(lastMonthSlot.totalBorrowsUsdCents)
      .toFixed();

  const cells = [
    {
      id: 'totalSupply',
      label: t('statsPage.marketKpis.totalSupply'),
      value: formatCentsToReadableValue({ value: data.totalSupplyUsdCents }),
      changePercentage: calculateChangePercentage({
        currentUsdCents: data.totalSupplyUsdCents,
        previousUsdCents: lastMonthSlot?.totalSupplyUsdCents,
      }),
    },
    {
      id: 'totalBorrows',
      label: t('statsPage.marketKpis.totalBorrows'),
      value: formatCentsToReadableValue({ value: data.totalBorrowsUsdCents }),
      changePercentage: calculateChangePercentage({
        currentUsdCents: data.totalBorrowsUsdCents,
        previousUsdCents: lastMonthSlot?.totalBorrowsUsdCents,
      }),
    },
    {
      id: 'liquidity',
      label: t('statsPage.marketKpis.liquidity'),
      value: formatCentsToReadableValue({ value: data.liquidityUsdCents }),
      changePercentage: calculateChangePercentage({
        currentUsdCents: data.liquidityUsdCents,
        previousUsdCents: lastMonthLiquidityUsdCents,
      }),
    },
    {
      id: 'utilization',
      label: t('statsPage.marketKpis.utilization'),
      value: formatPercentageToReadableValue(data.utilization * 100),
    },
  ];

  return (
    <Card className="p-4 sm:p-6">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-6">
        {cells.map(({ id, label, value, changePercentage }) => (
          <Cell
            key={id}
            className="min-w-0 whitespace-normal"
            label={label}
            value={
              <div className="flex flex-col gap-1">
                {value}
                {changePercentage !== undefined && (
                  <KpiChange
                    changePercentage={changePercentage}
                    label={t('statsPage.marketKpis.vsLastMonth')}
                  />
                )}
              </div>
            }
          />
        ))}
      </div>
    </Card>
  );
};
