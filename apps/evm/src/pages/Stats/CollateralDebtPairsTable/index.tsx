import {
  type ApiRiskDashboardCollateralDebtPair,
  useGetRiskDashboardCollateralAttribution,
} from 'clients/api';
import { Spinner, Table, type TableColumn } from 'components';
import { useTranslation } from 'libs/translations';
import { useMemo } from 'react';
import { formatCentsToReadableValue } from 'utilities';
import { MarketToken } from '../MarketToken';
import { UpdatedAtLabel } from '../UpdatedAtLabel';
import { formatInteger } from '../formatInteger';
import { formatNullableUsdCents } from '../formatNullableFigure';
import { useGetTokenByMarketAddress } from '../useGetTokenByMarketAddress';
import { TOP_PAIRS_COUNT } from './constants';

export const CollateralDebtPairsTable: React.FC = () => {
  const { t } = useTranslation();
  const { data, isLoading, isError } = useGetRiskDashboardCollateralAttribution();
  const getTokenByMarketAddress = useGetTokenByMarketAddress();

  // The API sorts pairs by attributed debt, descending
  const topPairs = useMemo(() => (data?.pairs ?? []).slice(0, TOP_PAIRS_COUNT), [data]);

  const columns = useMemo<TableColumn<ApiRiskDashboardCollateralDebtPair>[]>(
    () => [
      {
        key: 'collateral',
        label: t('statsPage.collateralDebtPairs.columns.collateral'),
        selectOptionLabel: t('statsPage.collateralDebtPairs.columns.collateral'),
        align: 'left',
        renderCell: pair => (
          <MarketToken
            marketAddress={pair.collateralMarketAddress}
            token={getTokenByMarketAddress(pair.collateralMarketAddress)}
          />
        ),
      },
      {
        key: 'borrowed',
        label: t('statsPage.collateralDebtPairs.columns.borrowed'),
        selectOptionLabel: t('statsPage.collateralDebtPairs.columns.borrowed'),
        align: 'left',
        renderCell: pair => (
          <MarketToken
            marketAddress={pair.debtMarketAddress}
            token={getTokenByMarketAddress(pair.debtMarketAddress)}
          />
        ),
      },
      {
        key: 'users',
        label: t('statsPage.collateralDebtPairs.columns.users'),
        selectOptionLabel: t('statsPage.collateralDebtPairs.columns.users'),
        align: 'right',
        renderCell: pair => formatInteger(String(pair.accountCount)),
      },
      {
        key: 'attributedDebt',
        label: t('statsPage.collateralDebtPairs.columns.attributedDebt'),
        selectOptionLabel: t('statsPage.collateralDebtPairs.columns.attributedDebt'),
        align: 'right',
        renderCell: pair => formatCentsToReadableValue({ value: pair.attributedDebtUsdCents }),
      },
      {
        key: 'withinTenPercentOfLiquidation',
        label: t('statsPage.collateralDebtPairs.columns.withinTenPercentOfLiquidation'),
        selectOptionLabel: t('statsPage.collateralDebtPairs.columns.withinTenPercentOfLiquidation'),
        align: 'right',
        renderCell: pair => formatNullableUsdCents(pair.attributedDebtWithinTenPercentDropUsdCents),
      },
    ],
    [t, getTokenByMarketAddress],
  );

  if (isLoading) {
    return (
      <div className="w-full min-h-32 flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (isError || !data) {
    return <p className="text-secondary">{t('statsPage.collateralDebtPairs.unavailable')}</p>;
  }

  if (topPairs.length === 0) {
    return <p className="text-secondary">{t('statsPage.collateralDebtPairs.noData')}</p>;
  }

  return (
    <Table
      className="pt-4"
      title={t('statsPage.collateralDebtPairs.title', { limit: TOP_PAIRS_COUNT })}
      header={
        <div className="px-4">
          <p className="text-b1r text-secondary">{t('statsPage.collateralDebtPairs.note')}</p>
          <UpdatedAtLabel asOf={data.asOf} />
        </div>
      }
      data={topPairs}
      columns={columns}
      rowKeyExtractor={pair => `${pair.collateralMarketAddress}-${pair.debtMarketAddress}`}
      tableLayout="auto"
    />
  );
};
