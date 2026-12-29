import { type RiskDashboardTopWalletsKind, useGetRiskDashboardTopWallets } from 'clients/api';
import { HealthFactorPill, type TableColumn, TokenIconWithSymbol } from 'components';
import { PLACEHOLDER_KEY } from 'constants/placeholders';
import { useTranslation } from 'libs/translations';
import { useMemo } from 'react';
import { formatCentsToReadableValue } from 'utilities';
import { useGetPoolLabel } from '../../Risk/useGetPoolLabel';
import { StatsTable } from '../../StatsTable';
import { WalletAddressLink } from '../../WalletAddressLink';
import { formatRoundedUsdCents } from '../../formatRoundedUsdCents';
import { useGetTokenByMarketAddress } from '../../useGetTokenByMarketAddress';
import { buildAccountRows } from './buildAccountRows';
import type { TopAccountRow } from './types';

export interface TopAccountsTableProps {
  kind: RiskDashboardTopWalletsKind;
  limit: number;
}

export const TopAccountsTable: React.FC<TopAccountsTableProps> = ({ kind, limit }) => {
  const { t } = useTranslation();
  const { data } = useGetRiskDashboardTopWallets({ kind, limit });
  const getTokenByMarketAddress = useGetTokenByMarketAddress();
  const getPoolLabel = useGetPoolLabel();

  const rows = useMemo(() => buildAccountRows(data?.wallets ?? []), [data]);

  if (rows.length === 0) {
    return null;
  }

  const columns: TableColumn<TopAccountRow>[] = [
    {
      key: 'wallet',
      label: t('statsPage.topAccounts.columns.wallet'),
      selectOptionLabel: t('statsPage.topAccounts.columns.wallet'),
      renderCell: row => <WalletAddressLink address={row.address} />,
    },
    {
      key: 'pool',
      label: t('statsPage.walletsTable.columns.pool'),
      selectOptionLabel: t('statsPage.walletsTable.columns.pool'),
      renderCell: row =>
        row.comptrollerAddress ? getPoolLabel(row.comptrollerAddress) : PLACEHOLDER_KEY,
    },
    {
      key: 'supply',
      label: t('statsPage.topAccounts.columns.supply'),
      selectOptionLabel: t('statsPage.topAccounts.columns.supply'),
      align: 'right',
      renderCell: row => formatCentsToReadableValue({ value: row.supplyUsdCents }),
    },
    {
      key: 'debt',
      label: t('statsPage.topAccounts.columns.debt'),
      selectOptionLabel: t('statsPage.topAccounts.columns.debt'),
      align: 'right',
      renderCell: row =>
        formatRoundedUsdCents({ usdCents: row.borrowUsdCents, isAmountPositive: row.hasDebt }),
    },
    {
      key: 'netEquity',
      label: t('statsPage.topAccounts.columns.netEquity'),
      selectOptionLabel: t('statsPage.topAccounts.columns.netEquity'),
      align: 'right',
      renderCell: row => formatCentsToReadableValue({ value: row.netEquityUsdCents }),
    },
    {
      key: 'healthFactor',
      label: t('statsPage.topAccounts.columns.healthFactor'),
      selectOptionLabel: t('statsPage.topAccounts.columns.healthFactor'),
      align: 'right',
      renderCell: row =>
        row.healthFactor === undefined ? (
          '-'
        ) : (
          <HealthFactorPill factor={row.healthFactor} hasFixedDecimals />
        ),
    },
    {
      key: 'largestPosition',
      label: t('statsPage.topAccounts.columns.largestPosition'),
      selectOptionLabel: t('statsPage.topAccounts.columns.largestPosition'),
      renderCell: row => {
        const token =
          row.largestPositionMarketAddress &&
          getTokenByMarketAddress(row.largestPositionMarketAddress);

        return token ? <TokenIconWithSymbol token={token} /> : '-';
      },
    },
    {
      key: 'markets',
      label: t('statsPage.topAccounts.columns.markets'),
      selectOptionLabel: t('statsPage.topAccounts.columns.markets'),
      align: 'right',
      renderCell: row => row.marketCount,
    },
  ];

  return (
    <StatsTable
      className="mt-4"
      columns={columns}
      data={rows}
      rowKeyExtractor={row => `top-accounts-${kind}-${row.address}-${row.comptrollerAddress ?? ''}`}
    />
  );
};
