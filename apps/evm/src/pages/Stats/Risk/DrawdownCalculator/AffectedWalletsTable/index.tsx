import { useRef } from 'react';

import {
  type ApiRiskDashboardAffectedWallet,
  type ApiRiskDashboardScenario,
  useGetRiskDashboardAffectedWallets,
} from 'clients/api';
import { HealthFactorPill, Pagination, Table, type TableColumn, Username } from 'components';
import { PLACEHOLDER_KEY } from 'constants/placeholders';
import { useTranslation } from 'libs/translations';
import { formatCentsToReadableValue, formatPercentageToReadableValue } from 'utilities';
import { convertHealthFactorMantissaToNumber } from '../../../convertHealthFactorMantissaToNumber';
import { AFFECTED_WALLETS_PAGE_PARAM_KEY, AFFECTED_WALLETS_PER_PAGE } from '../../constants';
import { useGetPoolLabel } from './useGetPoolLabel';

export interface AffectedWalletsTableProps {
  scenario: ApiRiskDashboardScenario;
  drawdownRatio: number;
  includeNearMiss: boolean;
  currentPage: number;
  onPageChange: (page: number) => void;
}

export const AffectedWalletsTable: React.FC<AffectedWalletsTableProps> = ({
  scenario,
  drawdownRatio,
  includeNearMiss,
  currentPage,
  onPageChange,
}) => {
  const { t } = useTranslation();
  const containerRef = useRef<HTMLDivElement>(null);

  const { data, isLoading, isError } = useGetRiskDashboardAffectedWallets({
    scenario,
    drawdownRatio,
    includeNearMiss,
    page: currentPage + 1,
    limit: AFFECTED_WALLETS_PER_PAGE,
  });
  const wallets = data?.wallets ?? [];
  const getPoolLabel = useGetPoolLabel();

  const columns: TableColumn<ApiRiskDashboardAffectedWallet>[] = [
    {
      key: 'wallet',
      label: t('statsPage.risk.affectedWallets.columns.wallet'),
      selectOptionLabel: t('statsPage.risk.affectedWallets.columns.wallet'),
      renderCell: wallet => <Username address={wallet.address} className="text-b1r text-primary" />,
    },
    {
      key: 'pool',
      label: t('statsPage.risk.affectedWallets.columns.pool'),
      selectOptionLabel: t('statsPage.risk.affectedWallets.columns.pool'),
      renderCell: wallet =>
        wallet.comptrollerAddress ? getPoolLabel(wallet.comptrollerAddress) : PLACEHOLDER_KEY,
    },
    ...(includeNearMiss
      ? [
          {
            key: 'bucket',
            label: t('statsPage.risk.affectedWallets.columns.bucket'),
            selectOptionLabel: t('statsPage.risk.affectedWallets.columns.bucket'),
            renderCell: (wallet: ApiRiskDashboardAffectedWallet) => {
              if (!wallet.bucket) {
                return PLACEHOLDER_KEY;
              }

              return wallet.bucket === 'near_miss'
                ? t('statsPage.risk.affectedWallets.buckets.nearMiss')
                : t('statsPage.risk.affectedWallets.buckets.eligible');
            },
          },
        ]
      : []),
    {
      key: 'collateral',
      label: t('statsPage.risk.affectedWallets.columns.collateral'),
      selectOptionLabel: t('statsPage.risk.affectedWallets.columns.collateral'),
      align: 'right',
      renderCell: wallet => formatCentsToReadableValue({ value: wallet.collateralUsdCents }),
    },
    {
      key: 'debt',
      label: t('statsPage.risk.affectedWallets.columns.debt'),
      selectOptionLabel: t('statsPage.risk.affectedWallets.columns.debt'),
      align: 'right',
      renderCell: wallet => formatCentsToReadableValue({ value: wallet.debtUsdCents }),
    },
    {
      key: 'healthFactor',
      label: t('statsPage.risk.affectedWallets.columns.healthFactor'),
      selectOptionLabel: t('statsPage.risk.affectedWallets.columns.healthFactor'),
      align: 'right',
      renderCell: wallet => (
        <HealthFactorPill
          factor={convertHealthFactorMantissaToNumber(wallet.healthFactorMantissa)}
        />
      ),
    },
    {
      key: 'healthFactorAtDrawdown',
      label: t('statsPage.risk.affectedWallets.columns.healthFactorAtDrawdown'),
      selectOptionLabel: t('statsPage.risk.affectedWallets.columns.healthFactorAtDrawdown'),
      align: 'right',
      renderCell: wallet => (
        <HealthFactorPill
          factor={convertHealthFactorMantissaToNumber(wallet.healthFactorAtDrawdownMantissa)}
        />
      ),
    },
    {
      key: 'criticalDrawdown',
      label: t('statsPage.risk.affectedWallets.columns.criticalDrawdown'),
      selectOptionLabel: t('statsPage.risk.affectedWallets.columns.criticalDrawdown'),
      align: 'right',
      renderCell: wallet =>
        wallet.criticalDrawdownRatio === null
          ? PLACEHOLDER_KEY
          : formatPercentageToReadableValue(wallet.criticalDrawdownRatio * 100),
    },
    {
      key: 'badDebt',
      label: t('statsPage.risk.affectedWallets.columns.badDebt'),
      selectOptionLabel: t('statsPage.risk.affectedWallets.columns.badDebt'),
      align: 'right',
      renderCell: wallet => formatCentsToReadableValue({ value: wallet.badDebtUsdCents }),
    },
  ];

  let placeholder: string | undefined;
  if (isError) {
    placeholder = t('statsPage.risk.affectedWallets.unavailable');
  } else if (!isLoading && wallets.length === 0) {
    placeholder = includeNearMiss
      ? t('statsPage.risk.affectedWallets.noDataWithNearMiss')
      : t('statsPage.risk.affectedWallets.noData');
  }

  return (
    <div ref={containerRef} className="flex flex-col">
      <Table
        variant="primary"
        minWidth="1200px"
        tableLayout="auto"
        columns={columns}
        data={wallets}
        isFetching={isLoading}
        rowKeyExtractor={wallet =>
          `affected-wallets-table-row-${wallet.address}-${wallet.comptrollerAddress}`
        }
        placeholder={placeholder}
      />

      <Pagination
        itemsCount={data?.total ?? 0}
        itemsPerPageCount={AFFECTED_WALLETS_PER_PAGE}
        paramKey={AFFECTED_WALLETS_PAGE_PARAM_KEY}
        onChange={onPageChange}
        scrollToRef={containerRef}
      />
    </div>
  );
};
