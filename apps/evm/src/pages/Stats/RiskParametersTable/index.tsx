import { type ApiRiskDashboardMarket, useGetRiskDashboardMarkets } from 'clients/api';
import { Spinner, type TableColumn } from 'components';
import { PLACEHOLDER_KEY } from 'constants/placeholders';
import { useTranslation } from 'libs/translations';
import { useMemo } from 'react';
import type { Token } from 'types';
import {
  calculatePercentage,
  convertPercentageFromSmartContract,
  convertPriceMantissaToDollars,
  formatCentsToReadableValue,
  formatPercentageToReadableValue,
} from 'utilities';
import { MarketToken } from '../MarketToken';
import { PaginatedStatsTable } from '../PaginatedStatsTable';
import { UpdatedAtLabel } from '../UpdatedAtLabel';
import { sortByMantissa } from '../sortByMantissa';
import { useGetMarketLookups } from '../useGetMarketLabel';
import { RISK_PARAMETERS_PAGE_PARAM_KEY, SMALL_PRICE_MAX_DECIMAL_PLACES } from './constants';

interface RiskRow extends ApiRiskDashboardMarket {
  label: string;
  underlyingToken: Token | null;
  priceCents: number | null;
  utilization: number;
}

export const RiskParametersTable: React.FC = () => {
  const { t } = useTranslation();
  const { getTokenByMarketAddress, getMarketLabel } = useGetMarketLookups();
  const { data, isLoading, isError } = useGetRiskDashboardMarkets();

  const rows = useMemo<RiskRow[]>(
    () =>
      (data?.markets ?? []).map(market => {
        const underlyingToken = getTokenByMarketAddress(market.marketAddress) ?? null;
        const priceCents = underlyingToken
          ? convertPriceMantissaToDollars({
              priceMantissa: market.priceMantissa,
              decimals: underlyingToken.decimals,
            })
              .multipliedBy(100)
              .toNumber()
          : null;
        const utilization = calculatePercentage({
          numerator: Number(market.totalBorrowsUsdCents),
          denominator: Number(market.totalSupplyUsdCents),
        });
        return {
          ...market,
          label: getMarketLabel(market.marketAddress),
          underlyingToken,
          priceCents,
          utilization,
        };
      }),
    [data, getTokenByMarketAddress, getMarketLabel],
  );

  const columns = useMemo<TableColumn<RiskRow>[]>(
    () => [
      {
        key: 'asset',
        label: t('statsPage.riskParametersTable.columns.asset'),
        selectOptionLabel: t('statsPage.riskParametersTable.columns.asset'),
        align: 'left',
        renderCell: row => (
          <MarketToken label={row.label} token={row.underlyingToken ?? undefined} />
        ),
      },
      {
        key: 'price',
        label: t('statsPage.riskParametersTable.columns.price'),
        selectOptionLabel: t('statsPage.riskParametersTable.columns.price'),
        align: 'right',
        renderCell: row =>
          row.priceCents === null
            ? PLACEHOLDER_KEY
            : formatCentsToReadableValue({
                value: row.priceCents,
                shorten: false,
                maxDecimalPlaces: row.priceCents < 100 ? SMALL_PRICE_MAX_DECIMAL_PLACES : undefined,
              }),
      },
      {
        key: 'collateralFactor',
        label: t('statsPage.riskParametersTable.columns.collateralFactor'),
        selectOptionLabel: t('statsPage.riskParametersTable.columns.collateralFactor'),
        align: 'right',
        renderCell: row =>
          formatPercentageToReadableValue(
            convertPercentageFromSmartContract(row.collateralFactorMantissa),
          ),
        sortRows: (a, b, direction) =>
          sortByMantissa(a.collateralFactorMantissa, b.collateralFactorMantissa, direction),
      },
      {
        key: 'liquidationThreshold',
        label: t('statsPage.riskParametersTable.columns.liquidationThreshold'),
        selectOptionLabel: t('statsPage.riskParametersTable.columns.liquidationThreshold'),
        align: 'right',
        renderCell: row =>
          formatPercentageToReadableValue(
            convertPercentageFromSmartContract(row.liquidationThresholdMantissa),
          ),
        sortRows: (a, b, direction) =>
          sortByMantissa(a.liquidationThresholdMantissa, b.liquidationThresholdMantissa, direction),
      },
      {
        key: 'liquidationIncentive',
        label: t('statsPage.riskParametersTable.columns.liquidationIncentive'),
        selectOptionLabel: t('statsPage.riskParametersTable.columns.liquidationIncentive'),
        align: 'right',
        renderCell: row =>
          formatPercentageToReadableValue(
            convertPercentageFromSmartContract(row.liquidationIncentiveMantissa),
          ),
        sortRows: (a, b, direction) =>
          sortByMantissa(a.liquidationIncentiveMantissa, b.liquidationIncentiveMantissa, direction),
      },
      {
        key: 'reserveFactor',
        label: t('statsPage.riskParametersTable.columns.reserveFactor'),
        selectOptionLabel: t('statsPage.riskParametersTable.columns.reserveFactor'),
        align: 'right',
        renderCell: row =>
          formatPercentageToReadableValue(
            convertPercentageFromSmartContract(row.reserveFactorMantissa),
          ),
        sortRows: (a, b, direction) =>
          sortByMantissa(a.reserveFactorMantissa, b.reserveFactorMantissa, direction),
      },
      {
        key: 'supplyCap',
        label: t('statsPage.riskParametersTable.columns.supplyCap'),
        selectOptionLabel: t('statsPage.riskParametersTable.columns.supplyCap'),
        align: 'right',
        renderCell: row => formatCentsToReadableValue({ value: row.supplyCapUsdCents }),
      },
      {
        key: 'borrowCap',
        label: t('statsPage.riskParametersTable.columns.borrowCap'),
        selectOptionLabel: t('statsPage.riskParametersTable.columns.borrowCap'),
        align: 'right',
        renderCell: row => formatCentsToReadableValue({ value: row.borrowCapUsdCents }),
      },
      {
        key: 'utilization',
        label: t('statsPage.riskParametersTable.columns.utilization'),
        selectOptionLabel: t('statsPage.riskParametersTable.columns.utilization'),
        align: 'right',
        renderCell: row => formatPercentageToReadableValue(row.utilization),
        sortRows: (a, b, direction) =>
          direction === 'asc' ? a.utilization - b.utilization : b.utilization - a.utilization,
      },
    ],
    [t],
  );

  if (isLoading) {
    return (
      <div className="w-full min-h-32 flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (isError || !data) {
    return <p className="text-secondary">{t('statsPage.riskParametersTable.unavailable')}</p>;
  }

  if (rows.length === 0) {
    return <p className="text-secondary">{t('statsPage.riskParametersTable.noData')}</p>;
  }

  return (
    <PaginatedStatsTable
      title={t('statsPage.riskParametersTable.title')}
      header={data.asOf && <UpdatedAtLabel asOf={data.asOf} />}
      data={rows}
      columns={columns}
      rowKeyExtractor={row => row.marketAddress}
      pageParamKey={RISK_PARAMETERS_PAGE_PARAM_KEY}
    />
  );
};
