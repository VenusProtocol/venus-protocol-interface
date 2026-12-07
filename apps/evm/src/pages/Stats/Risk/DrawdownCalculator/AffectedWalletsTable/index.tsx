import {
  type ApiRiskDashboardAffectedWallet,
  type ApiRiskDashboardScenario,
  useGetRiskDashboardAffectedWallets,
} from 'clients/api';
import { HealthFactorPill, type TableColumn } from 'components';
import { PLACEHOLDER_KEY } from 'constants/placeholders';
import { useTranslation } from 'libs/translations';
import { formatPercentageToReadableValue } from 'utilities';
import { convertHealthFactorMantissaToNumber } from '../../../convertHealthFactorMantissaToNumber';
import { RiskWalletsTable } from '../../RiskWalletsTable';
import { AFFECTED_WALLETS_PAGE_PARAM_KEY, RISK_WALLETS_PER_PAGE } from '../../constants';
import { useRiskWalletColumns } from '../../useRiskWalletColumns';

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

  const { data, isLoading, isError } = useGetRiskDashboardAffectedWallets({
    scenario,
    drawdownRatio,
    includeNearMiss,
    page: currentPage + 1,
    limit: RISK_WALLETS_PER_PAGE,
  });
  const wallets = data?.wallets ?? [];
  const { leadingColumns, badDebtColumn } = useRiskWalletColumns<ApiRiskDashboardAffectedWallet>({
    includeNearMiss,
  });

  const columns: TableColumn<ApiRiskDashboardAffectedWallet>[] = [
    ...leadingColumns,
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
    badDebtColumn,
  ];

  return (
    <RiskWalletsTable
      columns={columns}
      wallets={wallets}
      total={data?.total ?? 0}
      isLoading={isLoading}
      isError={isError}
      unavailableMessage={t('statsPage.risk.affectedWallets.unavailable')}
      noDataMessage={
        includeNearMiss
          ? t('statsPage.risk.affectedWallets.noDataWithNearMiss')
          : t('statsPage.risk.affectedWallets.noData')
      }
      pageParamKey={AFFECTED_WALLETS_PAGE_PARAM_KEY}
      onPageChange={onPageChange}
    />
  );
};
