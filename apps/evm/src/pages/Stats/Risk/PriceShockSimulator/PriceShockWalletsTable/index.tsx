import type { ApiRiskDashboardPriceShockWallet } from 'clients/api';
import { HealthFactorPill, type TableColumn } from 'components';
import { useTranslation } from 'libs/translations';
import { convertHealthFactorMantissaToNumber } from '../../../convertHealthFactorMantissaToNumber';
import { RiskWalletsTable } from '../../RiskWalletsTable';
import { PRICE_SHOCK_WALLETS_PAGE_PARAM_KEY } from '../../constants';
import { useRiskWalletColumns } from '../../useRiskWalletColumns';

export interface PriceShockWalletsTableProps {
  wallets: ApiRiskDashboardPriceShockWallet[];
  total: number;
  includeNearMiss: boolean;
  isLoading: boolean;
  isError: boolean;
  onPageChange: (page: number) => void;
}

export const PriceShockWalletsTable: React.FC<PriceShockWalletsTableProps> = ({
  includeNearMiss,
  ...otherProps
}) => {
  const { t } = useTranslation();
  const { leadingColumns, badDebtColumn } = useRiskWalletColumns<ApiRiskDashboardPriceShockWallet>({
    includeNearMiss,
  });

  const columns: TableColumn<ApiRiskDashboardPriceShockWallet>[] = [
    ...leadingColumns,
    {
      key: 'healthFactorAfterShocks',
      label: t('statsPage.risk.priceShock.columns.healthFactorAfterShocks'),
      selectOptionLabel: t('statsPage.risk.priceShock.columns.healthFactorAfterShocks'),
      align: 'right',
      renderCell: wallet => (
        <HealthFactorPill
          factor={convertHealthFactorMantissaToNumber(wallet.healthFactorAfterShocksMantissa)}
          hasFixedDecimals
        />
      ),
    },
    badDebtColumn,
  ];

  return (
    <RiskWalletsTable
      {...otherProps}
      columns={columns}
      unavailableMessage={t('statsPage.risk.priceShock.unavailable')}
      noDataMessage={
        includeNearMiss
          ? t('statsPage.risk.priceShock.noDataWithNearMiss')
          : t('statsPage.risk.priceShock.noData')
      }
      pageParamKey={PRICE_SHOCK_WALLETS_PAGE_PARAM_KEY}
    />
  );
};
