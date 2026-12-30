import { useGetLiquidationsSummary, useGetRiskDashboardWalletAggregates } from 'clients/api';
import { Card, Cell, Spinner } from 'components';
import { useTranslation } from 'libs/translations';
import { formatCentsToReadableValue } from 'utilities';
import { formatInteger } from '../../formatInteger';

export interface LiquidationsKpisProps {
  periodDays?: number;
}

export const LiquidationsKpis: React.FC<LiquidationsKpisProps> = ({ periodDays }) => {
  const { t } = useTranslation();
  const summary = useGetLiquidationsSummary({ periodDays });
  const walletAggregates = useGetRiskDashboardWalletAggregates();

  if (summary.isLoading || walletAggregates.isLoading) {
    return (
      <div className="w-full min-h-32 flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (summary.isError || !summary.data) {
    return <p className="text-secondary">{t('statsPage.liquidations.kpis.unavailable')}</p>;
  }

  const cells = [
    {
      id: 'count',
      label: t('statsPage.liquidations.kpis.count'),
      value: formatInteger(summary.data.count),
    },
    {
      id: 'debtRepaid',
      label: t('statsPage.liquidations.kpis.debtRepaid'),
      value: formatCentsToReadableValue({ value: summary.data.debtRepaidUsdCents }),
    },
    {
      id: 'collateralSeized',
      label: t('statsPage.liquidations.kpis.collateralSeized'),
      value: formatCentsToReadableValue({ value: summary.data.collateralSeizedUsdCents }),
    },
    {
      id: 'bonus',
      label: t('statsPage.liquidations.kpis.bonus'),
      value: formatCentsToReadableValue({ value: summary.data.bonusUsdCents }),
    },
    {
      id: 'activeLiquidators',
      label: t('statsPage.liquidations.kpis.activeLiquidators'),
      value: formatInteger(summary.data.activeLiquidators),
    },
    {
      id: 'uniqueBorrowers',
      label: t('statsPage.liquidations.kpis.uniqueBorrowers'),
      value: formatInteger(summary.data.uniqueBorrowers),
    },
    {
      id: 'walletsWithBadDebt',
      label: t('statsPage.liquidations.kpis.walletsWithBadDebt'),
      value: walletAggregates.data ? formatInteger(walletAggregates.data.walletsWithBadDebt) : '—',
    },
  ];

  return (
    <Card className="p-4 sm:p-6">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7 sm:gap-6">
        {cells.map(({ id, ...cell }) => (
          <Cell key={id} className="min-w-0 whitespace-normal" {...cell} />
        ))}
      </div>
    </Card>
  );
};
