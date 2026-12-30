import type { ApiRiskDashboardAffectedWallet } from 'clients/api';
import { HealthFactorPill, type TableColumn } from 'components';
import { PLACEHOLDER_KEY } from 'constants/placeholders';
import { useTranslation } from 'libs/translations';
import { formatCentsToReadableValue } from 'utilities';
import { WalletAddressLink } from '../../WalletAddressLink';
import { convertHealthFactorMantissaToNumber } from '../../convertHealthFactorMantissaToNumber';
import { formatRoundedUsdCents } from '../../formatRoundedUsdCents';
import { hasDebt } from '../../hasDebt';
import { useGetPoolLabel } from '../useGetPoolLabel';

export type RiskWallet = Pick<
  ApiRiskDashboardAffectedWallet,
  | 'address'
  | 'comptrollerAddress'
  | 'bucket'
  | 'collateralUsdCents'
  | 'debtUsdCents'
  | 'healthFactorMantissa'
  | 'badDebtUsdCents'
>;

export const useRiskWalletColumns = <TWallet extends RiskWallet>({
  includeNearMiss,
}: {
  includeNearMiss: boolean;
}) => {
  const { t } = useTranslation();
  const getPoolLabel = useGetPoolLabel();

  const bucketColumn: TableColumn<TWallet> = {
    key: 'bucket',
    label: t('statsPage.risk.affectedWallets.columns.bucket'),
    selectOptionLabel: t('statsPage.risk.affectedWallets.columns.bucket'),
    renderCell: wallet => {
      if (!wallet.bucket) {
        return PLACEHOLDER_KEY;
      }

      return wallet.bucket === 'near_miss'
        ? t('statsPage.risk.affectedWallets.buckets.nearMiss')
        : t('statsPage.risk.affectedWallets.buckets.eligible');
    },
  };

  const leadingColumns: TableColumn<TWallet>[] = [
    {
      key: 'wallet',
      label: t('statsPage.risk.affectedWallets.columns.wallet'),
      selectOptionLabel: t('statsPage.risk.affectedWallets.columns.wallet'),
      renderCell: wallet => <WalletAddressLink address={wallet.address} />,
    },
    {
      key: 'pool',
      label: t('statsPage.risk.affectedWallets.columns.pool'),
      selectOptionLabel: t('statsPage.risk.affectedWallets.columns.pool'),
      renderCell: wallet => (
        <span className="whitespace-nowrap">
          {wallet.comptrollerAddress ? getPoolLabel(wallet.comptrollerAddress) : PLACEHOLDER_KEY}
        </span>
      ),
    },
    ...(includeNearMiss ? [bucketColumn] : []),
    {
      key: 'collateral',
      label: t('statsPage.risk.affectedWallets.columns.collateral'),
      selectOptionLabel: t('statsPage.risk.affectedWallets.columns.collateral'),
      align: 'right',
      renderCell: wallet =>
        formatRoundedUsdCents({
          usdCents: wallet.collateralUsdCents,
          // A health factor above 0 with debt means some collateral
          isAmountPositive: hasDebt(wallet) && wallet.healthFactorMantissa !== '0',
        }),
    },
    {
      key: 'debt',
      label: t('statsPage.risk.affectedWallets.columns.debt'),
      selectOptionLabel: t('statsPage.risk.affectedWallets.columns.debt'),
      align: 'right',
      renderCell: wallet =>
        formatRoundedUsdCents({ usdCents: wallet.debtUsdCents, isAmountPositive: hasDebt(wallet) }),
    },
    {
      key: 'healthFactor',
      label: t('statsPage.risk.affectedWallets.columns.healthFactor'),
      selectOptionLabel: t('statsPage.risk.affectedWallets.columns.healthFactor'),
      align: 'right',
      renderCell: wallet => (
        <HealthFactorPill
          factor={convertHealthFactorMantissaToNumber(wallet.healthFactorMantissa)}
          hasFixedDecimals
        />
      ),
    },
  ];

  const badDebtColumn: TableColumn<TWallet> = {
    key: 'badDebt',
    label: t('statsPage.risk.affectedWallets.columns.badDebt'),
    selectOptionLabel: t('statsPage.risk.affectedWallets.columns.badDebt'),
    align: 'right',
    renderCell: wallet => formatCentsToReadableValue({ value: wallet.badDebtUsdCents }),
  };

  return { leadingColumns, badDebtColumn };
};
