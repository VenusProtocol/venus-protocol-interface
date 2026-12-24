import {
  type ApiRiskDashboardCollateralDebtPair,
  useGetRiskDashboardCollateralAttribution,
} from 'clients/api';
import { Spinner, type TableColumn } from 'components';
import { useTranslation } from 'libs/translations';
import { useMemo } from 'react';
import { formatCentsToReadableValue } from 'utilities';
import { useRenderMarketToken } from '../MarketToken';
import { PaginatedStatsTable } from '../PaginatedStatsTable';
import { UpdatedAtLabel } from '../UpdatedAtLabel';
import { formatInteger } from '../formatInteger';
import { formatNullableUsdCents } from '../formatNullableFigure';
import { COLLATERAL_DEBT_PAIRS_PAGE_PARAM_KEY, TOP_PAIRS_COUNT } from './constants';

export const CollateralDebtPairsTable: React.FC = () => {
  const { t } = useTranslation();
  const { data, isLoading, isError } = useGetRiskDashboardCollateralAttribution();
  const renderMarketToken = useRenderMarketToken();

  // The API sorts pairs by attributed debt, descending
  const topPairs = useMemo(() => (data?.pairs ?? []).slice(0, TOP_PAIRS_COUNT), [data]);

  const columns = useMemo<TableColumn<ApiRiskDashboardCollateralDebtPair>[]>(
    () => [
      {
        key: 'collateral',
        label: t('statsPage.collateralDebtPairs.columns.collateral'),
        selectOptionLabel: t('statsPage.collateralDebtPairs.columns.collateral'),
        align: 'left',
        renderCell: pair => renderMarketToken(pair.collateralMarketAddress),
      },
      {
        key: 'borrowed',
        label: t('statsPage.collateralDebtPairs.columns.borrowed'),
        selectOptionLabel: t('statsPage.collateralDebtPairs.columns.borrowed'),
        align: 'left',
        renderCell: pair => renderMarketToken(pair.debtMarketAddress),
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
    [t, renderMarketToken],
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
    <PaginatedStatsTable
      title={t('statsPage.collateralDebtPairs.title', { limit: TOP_PAIRS_COUNT })}
      header={
        <div>
          <p className="text-b1r text-secondary">{t('statsPage.collateralDebtPairs.note')}</p>
          <UpdatedAtLabel asOf={data.asOf} />
        </div>
      }
      data={topPairs}
      columns={columns}
      rowKeyExtractor={pair => `${pair.collateralMarketAddress}-${pair.debtMarketAddress}`}
      pageParamKey={COLLATERAL_DEBT_PAIRS_PAGE_PARAM_KEY}
    />
  );
};
