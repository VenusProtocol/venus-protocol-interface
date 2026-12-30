import { cn } from '@venusprotocol/ui';
import { useGetRiskDashboardWalletAggregates } from 'clients/api';
import { Card, Cell } from 'components';
import { useTranslation } from 'libs/translations';
import { formatCentsToReadableValue } from 'utilities';
import { SectionSpinner } from '../SectionSpinner';
import { UpdatedAtLabel } from '../UpdatedAtLabel';
import { formatInteger } from '../formatInteger';

const MIN_HEIGHT_CLASS_NAME = 'min-h-112 sm:min-h-79.5 xl:min-h-54.5';

export const WalletKpis: React.FC = () => {
  const { t } = useTranslation();
  const { data, isLoading, isError } = useGetRiskDashboardWalletAggregates();

  if (isLoading) {
    return <SectionSpinner className={MIN_HEIGHT_CLASS_NAME} />;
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
    <Card className={cn('p-4 sm:p-6', MIN_HEIGHT_CLASS_NAME)}>
      <UpdatedAtLabel asOf={data.asOf} className="mb-4" />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-6 xl:grid-cols-5">
        {cells.map(({ id, ...cell }) => (
          <Cell key={id} className="min-w-0 whitespace-normal" {...cell} />
        ))}
      </div>
    </Card>
  );
};
