import { getBlockTimeByChainId } from '@venusprotocol/chains';
import {
  type ApiRiskDashboardMarket,
  useGetPool,
  useGetRiskDashboardMarkets,
  useGetSpokePools,
} from 'clients/api';
import { Cell, InfoIcon, NoResults, Spinner, type TableColumn, TextField } from 'components';
import { PLACEHOLDER_KEY } from 'constants/placeholders';
import { useChain } from 'hooks/useChain';
import { useUrlPagination } from 'hooks/useUrlPagination';
import { useTranslation } from 'libs/translations';
import { useChainId } from 'libs/wallet';
import { useMemo, useState } from 'react';
import type { Token } from 'types';
import { formatPercentageToReadableValue } from 'utilities';
import { getAddress } from 'viem';
import { MarketToken } from '../MarketToken';
import { PaginatedStatsTable } from '../PaginatedStatsTable';
import { UpdatedAtLabel } from '../UpdatedAtLabel';
import { calculateRatio } from '../calculateRatio';
import { compareNullable } from '../compareNullable';
import { convertNullableCentsToNumber } from '../convertNullableCentsToNumber';
import { formatInteger } from '../formatInteger';
import { getOldestAsOf } from '../getOldestAsOf';
import { useGetMarketLookups } from '../useGetMarketLabel';
import { calculateApyPercentage } from './calculateApyPercentage';
import {
  CAP_FILLED_DANGER_FRACTION,
  CAP_FILLED_WARNING_FRACTION,
  MARKETS_PAGE_PARAM_KEY,
  UTILIZATION_DANGER_FRACTION,
  UTILIZATION_WARNING_FRACTION,
} from './constants';
import { countActiveMarkets } from './countActiveMarkets';
import { renderPercentageCell } from './renderPercentageCell';
import { renderRiskLevelPercentageCell } from './renderRiskLevelPercentageCell';
import { renderUsdCell } from './renderUsdCell';

interface ParticipantCounts {
  supplierCount: number | null;
  borrowerCount: number | null;
}

interface MarketRow extends ApiRiskDashboardMarket {
  label: string;
  underlyingToken: Token | null;
  utilization: number | null;
  supplyApyPercentage: number | null;
  borrowApyPercentage: number | null;
  supplyCapFilledFraction: number | null;
  borrowCapFilledFraction: number | null;
  topSupplierShareFraction: number | null;
  topBorrowerShareFraction: number | null;
  supplierCount: number | null;
  borrowerCount: number | null;
}

export const MarketsTable: React.FC = () => {
  const { t } = useTranslation();
  const { chainId } = useChainId();
  const { corePoolComptrollerContractAddress } = useChain();
  const { getTokenByMarketAddress, getMarketLabel } = useGetMarketLookups();
  const { data, isLoading, isError } = useGetRiskDashboardMarkets();
  const { data: corePoolData } = useGetPool({
    poolComptrollerAddress: corePoolComptrollerContractAddress,
  });
  const { data: spokePoolsData } = useGetSpokePools();
  const [searchValue, setSearchValue] = useState('');
  const { currentPage, setCurrentPage } = useUrlPagination({ paramKey: MARKETS_PAGE_PARAM_KEY });

  const updateSearchValue = (newSearchValue: string) => {
    setSearchValue(newSearchValue);

    if (currentPage !== 0) {
      setCurrentPage(0);
    }
  };

  const blocksPerDay = getBlockTimeByChainId({ chainId })?.blocksPerDay;

  const participantCountsByMarketAddress = useMemo(() => {
    const map = new Map<string, ParticipantCounts>();
    for (const asset of (spokePoolsData?.spokePools ?? []).flatMap(pool => pool.assets)) {
      map.set(
        getAddress(asset.vToken.address),
        asset.isParticipantCountUnavailable
          ? { supplierCount: null, borrowerCount: null }
          : { supplierCount: asset.supplierCount, borrowerCount: asset.borrowerCount },
      );
    }
    // A market that is also in the core pool keeps its core pool counts
    for (const asset of corePoolData?.pool?.assets ?? []) {
      map.set(getAddress(asset.vToken.address), {
        supplierCount: asset.supplierCount,
        borrowerCount: asset.borrowerCount,
      });
    }
    return map;
  }, [corePoolData, spokePoolsData]);

  const markets = data?.markets;

  const activeMarketCount = useMemo(
    () =>
      countActiveMarkets({
        // Active Markets counts the Core Pool markets only
        markets: (markets ?? []).filter(market => !market.isSpokeMarket),
        getMarketLabel,
      }),
    [markets, getMarketLabel],
  );

  const rows = useMemo<MarketRow[]>(
    () =>
      (markets ?? []).map(market => {
        const participantCounts = participantCountsByMarketAddress.get(
          getAddress(market.marketAddress),
        );

        return {
          ...market,
          label: getMarketLabel(market.marketAddress),
          underlyingToken: getTokenByMarketAddress(market.marketAddress) ?? null,
          supplierCount: participantCounts?.supplierCount ?? null,
          borrowerCount: participantCounts?.borrowerCount ?? null,
          utilization: calculateRatio(market.totalBorrowsUsdCents, market.totalSupplyUsdCents),
          supplyApyPercentage: calculateApyPercentage(
            market.supplyRatePerBlockMantissa,
            blocksPerDay,
          ),
          borrowApyPercentage: calculateApyPercentage(
            market.borrowRatePerBlockMantissa,
            blocksPerDay,
          ),
          supplyCapFilledFraction: calculateRatio(
            market.totalSupplyUsdCents,
            market.supplyCapUsdCents,
          ),
          borrowCapFilledFraction: calculateRatio(
            market.totalBorrowsUsdCents,
            market.borrowCapUsdCents,
          ),
          topSupplierShareFraction: calculateRatio(
            market.topSupplierUsdCents,
            market.totalSupplyUsdCents,
          ),
          topBorrowerShareFraction: calculateRatio(
            market.topBorrowerUsdCents,
            market.totalBorrowsUsdCents,
          ),
        };
      }),
    [
      markets,
      getMarketLabel,
      getTokenByMarketAddress,
      participantCountsByMarketAddress,
      blocksPerDay,
    ],
  );

  const filteredRows = useMemo(() => {
    const searchText = searchValue.trim().toLowerCase();
    return rows.filter(
      row =>
        row.label.toLowerCase().includes(searchText) ||
        row.marketAddress.toLowerCase() === searchText,
    );
  }, [rows, searchValue]);

  const columns = useMemo<TableColumn<MarketRow>[]>(
    () => [
      {
        key: 'asset',
        label: t('statsPage.marketsTable.columns.asset'),
        selectOptionLabel: t('statsPage.marketsTable.columns.asset'),
        align: 'left',
        renderCell: row => (
          <MarketToken label={row.label} token={row.underlyingToken ?? undefined} />
        ),
        sortRows: (a, b, direction) =>
          direction === 'asc' ? a.label.localeCompare(b.label) : b.label.localeCompare(a.label),
      },
      {
        key: 'totalSupplyUsdCents',
        label: t('statsPage.marketsTable.columns.totalSupply'),
        selectOptionLabel: t('statsPage.marketsTable.columns.totalSupply'),
        align: 'right',
        renderCell: row => renderUsdCell(row.totalSupplyUsdCents),
        sortRows: (a, b, direction) =>
          compareNullable(
            convertNullableCentsToNumber(a.totalSupplyUsdCents),
            convertNullableCentsToNumber(b.totalSupplyUsdCents),
            direction,
          ),
      },
      {
        key: 'totalBorrowsUsdCents',
        label: t('statsPage.marketsTable.columns.totalBorrows'),
        selectOptionLabel: t('statsPage.marketsTable.columns.totalBorrows'),
        align: 'right',
        renderCell: row => renderUsdCell(row.totalBorrowsUsdCents),
        sortRows: (a, b, direction) =>
          compareNullable(
            convertNullableCentsToNumber(a.totalBorrowsUsdCents),
            convertNullableCentsToNumber(b.totalBorrowsUsdCents),
            direction,
          ),
      },
      {
        key: 'utilization',
        label: t('statsPage.marketsTable.columns.utilization'),
        selectOptionLabel: t('statsPage.marketsTable.columns.utilization'),
        align: 'right',
        renderCell: row =>
          renderRiskLevelPercentageCell({
            fraction: row.utilization,
            warningFraction: UTILIZATION_WARNING_FRACTION,
            dangerFraction: UTILIZATION_DANGER_FRACTION,
          }),
        sortRows: (a, b, direction) => compareNullable(a.utilization, b.utilization, direction),
      },
      {
        key: 'supplyApy',
        label: t('statsPage.marketsTable.columns.supplyApy'),
        selectOptionLabel: t('statsPage.marketsTable.columns.supplyApy'),
        align: 'right',
        renderCell: row =>
          row.supplyApyPercentage === null
            ? PLACEHOLDER_KEY
            : formatPercentageToReadableValue(row.supplyApyPercentage),
        sortRows: (a, b, direction) =>
          compareNullable(a.supplyApyPercentage, b.supplyApyPercentage, direction),
      },
      {
        key: 'borrowApy',
        label: t('statsPage.marketsTable.columns.borrowApy'),
        selectOptionLabel: t('statsPage.marketsTable.columns.borrowApy'),
        align: 'right',
        renderCell: row =>
          row.borrowApyPercentage === null
            ? PLACEHOLDER_KEY
            : formatPercentageToReadableValue(row.borrowApyPercentage),
        sortRows: (a, b, direction) =>
          compareNullable(a.borrowApyPercentage, b.borrowApyPercentage, direction),
      },
      {
        key: 'totalDebtAgainst',
        label: t('statsPage.marketsTable.columns.totalDebtAgainst'),
        selectOptionLabel: t('statsPage.marketsTable.columns.totalDebtAgainst'),
        align: 'right',
        renderCell: row => renderUsdCell(row.totalDebtAgainstUsdCents),
      },
      {
        key: 'stablecoinDebt',
        label: t('statsPage.marketsTable.columns.stablecoinDebt'),
        selectOptionLabel: t('statsPage.marketsTable.columns.stablecoinDebt'),
        align: 'right',
        renderCell: row => renderUsdCell(row.stablecoinDebtUsdCents),
      },
      {
        key: 'bnbDebt',
        label: t('statsPage.marketsTable.columns.bnbDebt'),
        selectOptionLabel: t('statsPage.marketsTable.columns.bnbDebt'),
        align: 'right',
        renderCell: row => renderUsdCell(row.bnbDebtUsdCents),
      },
      {
        key: 'otherDebt',
        label: t('statsPage.marketsTable.columns.otherDebt'),
        selectOptionLabel: t('statsPage.marketsTable.columns.otherDebt'),
        align: 'right',
        renderCell: row => renderUsdCell(row.otherDebtUsdCents),
      },
      {
        key: 'liquidityUsdCents',
        label: t('statsPage.marketsTable.columns.liquidity'),
        selectOptionLabel: t('statsPage.marketsTable.columns.liquidity'),
        align: 'right',
        renderCell: row => renderUsdCell(row.liquidityUsdCents),
        sortRows: (a, b, direction) =>
          compareNullable(
            convertNullableCentsToNumber(a.liquidityUsdCents),
            convertNullableCentsToNumber(b.liquidityUsdCents),
            direction,
          ),
      },
      {
        key: 'supplyCap',
        label: t('statsPage.marketsTable.columns.supplyCap'),
        selectOptionLabel: t('statsPage.marketsTable.columns.supplyCap'),
        align: 'right',
        renderCell: row => renderUsdCell(row.supplyCapUsdCents),
        sortRows: (a, b, direction) =>
          compareNullable(Number(a.supplyCapUsdCents), Number(b.supplyCapUsdCents), direction),
      },
      {
        key: 'borrowCap',
        label: t('statsPage.marketsTable.columns.borrowCap'),
        selectOptionLabel: t('statsPage.marketsTable.columns.borrowCap'),
        align: 'right',
        renderCell: row => renderUsdCell(row.borrowCapUsdCents),
        sortRows: (a, b, direction) =>
          compareNullable(Number(a.borrowCapUsdCents), Number(b.borrowCapUsdCents), direction),
      },
      {
        key: 'supplyCapFilled',
        label: t('statsPage.marketsTable.columns.supplyCapFilled'),
        selectOptionLabel: t('statsPage.marketsTable.columns.supplyCapFilled'),
        align: 'right',
        renderCell: row =>
          renderRiskLevelPercentageCell({
            fraction: row.supplyCapFilledFraction,
            warningFraction: CAP_FILLED_WARNING_FRACTION,
            dangerFraction: CAP_FILLED_DANGER_FRACTION,
          }),
        sortRows: (a, b, direction) =>
          compareNullable(a.supplyCapFilledFraction, b.supplyCapFilledFraction, direction),
      },
      {
        key: 'borrowCapFilled',
        label: t('statsPage.marketsTable.columns.borrowCapFilled'),
        selectOptionLabel: t('statsPage.marketsTable.columns.borrowCapFilled'),
        align: 'right',
        renderCell: row =>
          renderRiskLevelPercentageCell({
            fraction: row.borrowCapFilledFraction,
            warningFraction: CAP_FILLED_WARNING_FRACTION,
            dangerFraction: CAP_FILLED_DANGER_FRACTION,
          }),
        sortRows: (a, b, direction) =>
          compareNullable(a.borrowCapFilledFraction, b.borrowCapFilledFraction, direction),
      },
      {
        key: 'topSupplierShare',
        label: t('statsPage.marketsTable.columns.topSupplierShare'),
        selectOptionLabel: t('statsPage.marketsTable.columns.topSupplierShare'),
        align: 'right',
        renderCell: row => renderPercentageCell(row.topSupplierShareFraction),
        sortRows: (a, b, direction) =>
          compareNullable(a.topSupplierShareFraction, b.topSupplierShareFraction, direction),
      },
      {
        key: 'topBorrowerShare',
        label: t('statsPage.marketsTable.columns.topBorrowerShare'),
        selectOptionLabel: t('statsPage.marketsTable.columns.topBorrowerShare'),
        align: 'right',
        renderCell: row => renderPercentageCell(row.topBorrowerShareFraction),
        sortRows: (a, b, direction) =>
          compareNullable(a.topBorrowerShareFraction, b.topBorrowerShareFraction, direction),
      },
      {
        key: 'suppliers',
        label: (
          <div className="flex items-center gap-x-1">
            <span>{t('statsPage.marketsTable.columns.suppliers')}</span>
            <InfoIcon tooltip={t('statsPage.marketsTable.columns.suppliersTooltip')} />
          </div>
        ),
        selectOptionLabel: t('statsPage.marketsTable.columns.suppliers'),
        align: 'right',
        renderCell: row =>
          row.supplierCount === null ? PLACEHOLDER_KEY : formatInteger(String(row.supplierCount)),
        sortRows: (a, b, direction) => compareNullable(a.supplierCount, b.supplierCount, direction),
      },
      {
        key: 'borrowers',
        label: (
          <div className="flex items-center gap-x-1">
            <span>{t('statsPage.marketsTable.columns.borrowers')}</span>
            <InfoIcon tooltip={t('statsPage.marketsTable.columns.borrowersTooltip')} />
          </div>
        ),
        selectOptionLabel: t('statsPage.marketsTable.columns.borrowers'),
        align: 'right',
        renderCell: row =>
          row.borrowerCount === null ? PLACEHOLDER_KEY : formatInteger(String(row.borrowerCount)),
        sortRows: (a, b, direction) => compareNullable(a.borrowerCount, b.borrowerCount, direction),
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
    return <p className="text-secondary">{t('statsPage.marketsTable.unavailable')}</p>;
  }

  if (rows.length === 0) {
    return <p className="text-secondary">{t('statsPage.marketsTable.noData')}</p>;
  }

  const totalSupplyColumn = columns.find(col => col.key === 'totalSupplyUsdCents');

  return (
    <PaginatedStatsTable
      title={t('statsPage.marketsTable.title')}
      header={
        <div className="flex flex-col gap-4">
          <UpdatedAtLabel asOf={getOldestAsOf([data.asOf, data.riskAsOf])} />

          <div className="flex flex-wrap items-end justify-between gap-4">
            <Cell label={t('statsPage.marketsTable.activeMarkets')} value={activeMarketCount} />

            <TextField
              size="xs"
              value={searchValue}
              onChange={event => updateSearchValue(event.currentTarget.value)}
              placeholder={t('statsPage.marketsTable.searchPlaceholder')}
              leftIconSrc="magnifier"
              className="w-full sm:w-60"
            />
          </div>
        </div>
      }
      placeholder={
        <NoResults
          iconName="market"
          title={t('statsPage.marketsTable.noMatch')}
          onReset={() => updateSearchValue('')}
        />
      }
      data={filteredRows}
      columns={columns}
      rowKeyExtractor={row => row.marketAddress}
      pageParamKey={MARKETS_PAGE_PARAM_KEY}
      initialOrder={
        totalSupplyColumn ? { orderBy: totalSupplyColumn, orderDirection: 'desc' } : undefined
      }
    />
  );
};
