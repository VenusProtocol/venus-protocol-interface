import { type RiskDashboardTopWalletsKind, useGetRiskDashboardTopWallets } from 'clients/api';
import { HealthFactorPill, Table, type TableColumn, TokenIconWithSymbol } from 'components';
import { useGetVTokens } from 'libs/tokens/hooks/useGetVTokens';
import { useTranslation } from 'libs/translations';
import { useMemo } from 'react';
import type { Token } from 'types';
import { formatCentsToReadableValue } from 'utilities';
import { getAddress } from 'viem';
import { WalletAddressLink } from '../../WalletAddressLink';
import { buildAccountRows } from './buildAccountRows';
import type { TopAccountRow } from './types';

export interface TopAccountsTableProps {
  kind: RiskDashboardTopWalletsKind;
  limit: number;
}

export const TopAccountsTable: React.FC<TopAccountsTableProps> = ({ kind, limit }) => {
  const { t } = useTranslation();
  const { data } = useGetRiskDashboardTopWallets({ kind, limit });
  const vTokens = useGetVTokens();

  const underlyingTokenByMarketAddress = useMemo(() => {
    const map: Record<string, Token> = {};
    for (const vToken of vTokens) {
      map[getAddress(vToken.address)] = vToken.underlyingToken;
    }
    return map;
  }, [vTokens]);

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
      renderCell: row => formatCentsToReadableValue({ value: row.borrowUsdCents }),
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
        row.healthFactor === undefined ? '-' : <HealthFactorPill factor={row.healthFactor} />,
    },
    {
      key: 'largestPosition',
      label: t('statsPage.topAccounts.columns.largestPosition'),
      selectOptionLabel: t('statsPage.topAccounts.columns.largestPosition'),
      renderCell: row => {
        const token =
          row.largestPositionMarketAddress &&
          underlyingTokenByMarketAddress[row.largestPositionMarketAddress];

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
    <Table
      className="mt-4"
      variant="primary"
      minWidth="1000px"
      tableLayout="auto"
      columns={columns}
      data={rows}
      rowKeyExtractor={row => `top-accounts-${kind}-${row.address}`}
    />
  );
};
