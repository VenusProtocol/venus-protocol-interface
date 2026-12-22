import { useGetRiskDashboardWalletAggregates } from 'clients/api';
import { Card, Cell, Spinner } from 'components';
import { useTranslation } from 'libs/translations';
import { formatCentsToReadableValue } from 'utilities';
import { UpdatedAtLabel } from '../UpdatedAtLabel';
import { formatInteger } from '../formatInteger';

export const WalletKpis: React.FC = () => {
  const { t } = useTranslation();
  const { data, isLoading, isError } = useGetRiskDashboardWalletAggregates();

  if (isLoading) {
    return <Spinner />;
  }

  if (isError || !data) {
    return <p className="text-secondary">{t('statsPage.walletKpis.unavailable')}</p>;
  }

  const cells = [
    {
      id: 'totalSuppliers',
      label: t('statsPage.walletKpis.totalSuppliers'),
      value: formatInteger(data.totalSuppliers),
    },
    {
      id: 'suppliersWithPositionAboveMinUsdValue',
      label: t('statsPage.walletKpis.suppliersWithPositionAboveMinUsdValue'),
      value: formatInteger(data.suppliersWithPositionAboveMinUsdValue),
    },
    {
      id: 'totalBorrowers',
      label: t('statsPage.walletKpis.totalBorrowers'),
      value: formatInteger(data.totalBorrowers),
    },
    {
      id: 'borrowersWithPositionAboveMinUsdValue',
      label: t('statsPage.walletKpis.borrowersWithPositionAboveMinUsdValue'),
      value: formatInteger(data.borrowersWithPositionAboveMinUsdValue),
    },
    {
      id: 'walletsAtRisk',
      label: t('statsPage.walletKpis.walletsAtRisk'),
      value: formatInteger(data.walletsAtRisk),
    },
    {
      id: 'eligibleForLiquidation',
      label: t('statsPage.walletKpis.eligibleForLiquidation'),
      value: formatInteger(data.walletsEligibleForLiquidation),
    },
    {
      id: 'valueEligibleForLiquidation',
      label: t('statsPage.walletKpis.valueEligibleForLiquidation'),
      value: formatCentsToReadableValue({ value: data.valueEligibleForLiquidationUsdCents }),
    },
    {
      id: 'totalCollateralAtRisk',
      label: t('statsPage.walletKpis.totalCollateralAtRisk'),
      tooltip: t('statsPage.walletKpis.totalCollateralAtRiskTooltip'),
      value: formatCentsToReadableValue({ value: data.totalCollateralAtRiskUsdCents }),
    },
    {
      id: 'totalBadDebt',
      label: t('statsPage.walletKpis.totalBadDebt'),
      value: formatCentsToReadableValue({ value: data.totalBadDebtUsdCents }),
    },
  ];

  return (
    <Card className="p-4 sm:p-6">
      <UpdatedAtLabel asOf={data.asOf} className="mb-4" />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-3 xl:grid-cols-5">
        {cells.map(({ id, ...cell }) => (
          <Cell key={id} className="min-w-0 whitespace-normal" {...cell} />
        ))}
      </div>
    </Card>
  );
};
