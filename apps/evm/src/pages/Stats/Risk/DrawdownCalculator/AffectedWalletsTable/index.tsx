import {
  type ApiRiskDashboardAffectedWallet,
  type ApiRiskDashboardPositionKind,
  type ApiRiskDashboardScenario,
  useGetRiskDashboardAffectedWallets,
} from 'clients/api';
import { HealthFactorPill, type TableColumn } from 'components';
import { PLACEHOLDER_KEY } from 'constants/placeholders';
import { useTranslation } from 'libs/translations';
import { formatPercentageToReadableValue } from 'utilities';
import { ROWS_PER_PAGE } from '../../../constants';
import { convertHealthFactorMantissaToNumber } from '../../../convertHealthFactorMantissaToNumber';
import { formatNullableUsdCents } from '../../../formatNullableFigure';
import { RiskWalletsTable } from '../../RiskWalletsTable';
import { AFFECTED_WALLETS_PAGE_PARAM_KEY } from '../../constants';
import type { RiskDefinition } from '../../getDrawdownFigures';
import { useRiskWalletColumns } from '../../useRiskWalletColumns';

export interface AffectedWalletsTableProps {
  scenario: ApiRiskDashboardScenario;
  drawdownRatio: number;
  includeNearMiss: boolean;
  definition: RiskDefinition;
  currentPage: number;
  onPageChange: (page: number) => void;
}

export const AffectedWalletsTable: React.FC<AffectedWalletsTableProps> = ({
  scenario,
  drawdownRatio,
  includeNearMiss,
  definition,
  currentPage,
  onPageChange,
}) => {
  const { t } = useTranslation();

  const { data, isLoading, isError } = useGetRiskDashboardAffectedWallets({
    scenario,
    drawdownRatio,
    includeNearMiss,
    page: currentPage + 1,
    limit: ROWS_PER_PAGE,
  });
  const wallets = data?.wallets ?? [];
  const { leadingColumns, badDebtColumn } = useRiskWalletColumns<ApiRiskDashboardAffectedWallet>({
    includeNearMiss,
  });

  const positionKindLabels: Record<ApiRiskDashboardPositionKind, string> = {
    same_asset: t('statsPage.risk.affectedWallets.positionKinds.sameAsset'),
    correlated: t('statsPage.risk.affectedWallets.positionKinds.correlated'),
    uncorrelated: t('statsPage.risk.affectedWallets.positionKinds.uncorrelated'),
  };

  const calibratedColumns: TableColumn<ApiRiskDashboardAffectedWallet>[] = [
    {
      key: 'eligibleAboveOneDollar',
      label: t('statsPage.risk.affectedWallets.columns.eligibleAboveOneDollar'),
      selectOptionLabel: t('statsPage.risk.affectedWallets.columns.eligibleAboveOneDollar'),
      renderCell: ({ isEligibleAboveOneDollar }) => {
        if (isEligibleAboveOneDollar === undefined || isEligibleAboveOneDollar === null) {
          return PLACEHOLDER_KEY;
        }

        return isEligibleAboveOneDollar
          ? t('statsPage.risk.affectedWallets.yes')
          : t('statsPage.risk.affectedWallets.no');
      },
    },
    {
      key: 'badDebtAboveSupply',
      label: t('statsPage.risk.affectedWallets.columns.badDebt'),
      selectOptionLabel: t('statsPage.risk.affectedWallets.columns.badDebt'),
      align: 'right',
      renderCell: wallet => formatNullableUsdCents(wallet.badDebtAboveSupplyUsdCents),
    },
  ];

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
          hasFixedDecimals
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
      key: 'positionKind',
      label: t('statsPage.risk.affectedWallets.columns.positionKind'),
      selectOptionLabel: t('statsPage.risk.affectedWallets.columns.positionKind'),
      renderCell: wallet =>
        wallet.positionKind ? positionKindLabels[wallet.positionKind] : PLACEHOLDER_KEY,
    },
    ...(definition === 'calibrated' ? calibratedColumns : [badDebtColumn]),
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
