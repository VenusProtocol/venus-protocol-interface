import { useGetRiskDashboardMarketAggregates } from 'clients/api';
import { Card, Cell, Spinner } from 'components';
import { useTranslation } from 'libs/translations';
import { formatCentsToReadableValue, formatPercentageToReadableValue } from 'utilities';
import { UpdatedAtLabel } from '../UpdatedAtLabel';

export const MarketKpis: React.FC = () => {
  const { t } = useTranslation();
  const { data, isLoading, isError } = useGetRiskDashboardMarketAggregates();

  if (isLoading) {
    return <Spinner />;
  }

  if (isError || !data) {
    return <p className="text-secondary">{t('statsPage.marketKpis.unavailable')}</p>;
  }

  const cells = [
    {
      id: 'totalSupply',
      label: t('statsPage.marketKpis.totalSupply'),
      value: formatCentsToReadableValue({ value: data.totalSupplyUsdCents }),
    },
    {
      id: 'totalBorrows',
      label: t('statsPage.marketKpis.totalBorrows'),
      value: formatCentsToReadableValue({ value: data.totalBorrowsUsdCents }),
    },
    {
      id: 'liquidity',
      label: t('statsPage.marketKpis.liquidity'),
      value: formatCentsToReadableValue({ value: data.liquidityUsdCents }),
    },
    {
      id: 'utilization',
      label: t('statsPage.marketKpis.utilization'),
      value: formatPercentageToReadableValue(data.utilization * 100),
    },
  ];

  return (
    <Card className="p-4 sm:p-6">
      <UpdatedAtLabel asOf={data.asOf} className="mb-4" />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-6">
        {cells.map(({ id, ...cell }) => (
          <Cell key={id} className="min-w-0 whitespace-normal" {...cell} />
        ))}
      </div>
    </Card>
  );
};
