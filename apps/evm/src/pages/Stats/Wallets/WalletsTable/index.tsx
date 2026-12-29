import { useRef, useState } from 'react';

import {
  type ApiRiskDashboardWallet,
  type RiskDashboardWalletsOrderBy,
  type RiskDashboardWalletsRiskStatus,
  useGetRiskDashboardWallets,
} from 'clients/api';
import {
  HealthFactorPill,
  ImgGroup,
  InfoIcon,
  NoResults,
  type Order,
  Pagination,
  type TableColumn,
} from 'components';
import { PLACEHOLDER_KEY } from 'constants/placeholders';
import { useGetToken } from 'libs/tokens';
import { useTranslation } from 'libs/translations';
import type { Token } from 'types';
import { getAddress } from 'viem';
import { useGetPoolLabel } from '../../Risk/useGetPoolLabel';
import { StatsTable } from '../../StatsTable';
import { UpdatedAtLabel } from '../../UpdatedAtLabel';
import { WalletAddressLink } from '../../WalletAddressLink';
import { ROWS_PER_PAGE } from '../../constants';
import { convertHealthFactorMantissaToNumber } from '../../convertHealthFactorMantissaToNumber';
import { formatNullableUsdCents } from '../../formatNullableFigure';
import { formatRoundedUsdCents } from '../../formatRoundedUsdCents';
import { hasDebt } from '../../hasDebt';
import { NO_EMODE_GROUP_ID, useGetEModeGroupLabels } from '../../useGetEModeGroupLabels';
import { useGetTokenByMarketAddress } from '../../useGetTokenByMarketAddress';
import { formatBadDebtDuration } from './formatBadDebtDuration';
import { formatUsdCents } from './formatUsdCents';
import { hasVaiDebt } from './hasVaiDebt';
import { isOrderByKey } from './isOrderByKey';

export const WALLETS_PAGE_PARAM_KEY = 'walletsPage';

const renderTokenIcons = (tokens: (Token | undefined)[]) => {
  const tokenImgs = tokens
    .filter((token): token is Token => !!token)
    .map(token => ({ src: token.iconSrc, alt: token.symbol }));

  return tokenImgs.length > 0 ? (
    // Make the column wide enough to show all icons and the count
    <ImgGroup imgs={tokenImgs} removeDuplicates limit={8} className="min-w-max" />
  ) : (
    PLACEHOLDER_KEY
  );
};

export interface WalletsTableProps {
  riskStatus?: RiskDashboardWalletsRiskStatus;
  accountAddresses: string[];
  marketAddresses: string[];
  suppliedMarketAddresses: string[];
  borrowedMarketAddresses: string[];
  currentPage: number;
  onPageChange: (page: number) => void;
  onResetFilters?: () => void;
}

export const WalletsTable: React.FC<WalletsTableProps> = ({
  riskStatus,
  accountAddresses,
  marketAddresses,
  suppliedMarketAddresses,
  borrowedMarketAddresses,
  currentPage,
  onPageChange,
  onResetFilters,
}) => {
  const { t } = useTranslation();
  const containerRef = useRef<HTMLDivElement>(null);

  const [orderBy, setOrderBy] = useState<RiskDashboardWalletsOrderBy>(
    riskStatus === 'eligible_for_liquidation' ? 'borrow' : 'supply',
  );
  const [order, setOrder] = useState<'asc' | 'desc'>('desc');

  const { data, isLoading, isError } = useGetRiskDashboardWallets({
    page: currentPage + 1,
    limit: ROWS_PER_PAGE,
    orderBy,
    order,
    riskStatus,
    accountAddresses,
    marketAddresses,
    suppliedMarketAddresses,
    borrowedMarketAddresses,
  });
  const wallets = data?.wallets ?? [];

  const getTokenByMarketAddress = useGetTokenByMarketAddress();
  const vai = useGetToken({ symbol: 'VAI' });

  const getPositionTokens = (
    wallet: ApiRiskDashboardWallet,
    usdCentsKey: 'supplyUsdCents' | 'borrowUsdCents',
  ) =>
    wallet.positions
      .filter(position => Number(position[usdCentsKey]) > 0)
      .map(position => getTokenByMarketAddress(position.marketAddress));

  const eModeGroupLabelById = useGetEModeGroupLabels();
  const getPoolLabel = useGetPoolLabel();

  const columns: TableColumn<ApiRiskDashboardWallet>[] = [
    {
      key: 'wallet',
      label: t('statsPage.walletsTable.columns.wallet'),
      selectOptionLabel: t('statsPage.walletsTable.columns.wallet'),
      renderCell: wallet => <WalletAddressLink address={getAddress(wallet.address)} />,
    },
    {
      key: 'pool',
      label: t('statsPage.walletsTable.columns.pool'),
      selectOptionLabel: t('statsPage.walletsTable.columns.pool'),
      renderCell: ({ comptrollerAddress }) => (
        <span className="whitespace-nowrap">
          {comptrollerAddress ? getPoolLabel(comptrollerAddress) : PLACEHOLDER_KEY}
        </span>
      ),
    },
    {
      key: 'supply',
      label: t('statsPage.walletsTable.columns.supply'),
      selectOptionLabel: t('statsPage.walletsTable.columns.supply'),
      align: 'right',
      sortable: true,
      renderCell: wallet => formatUsdCents(wallet.totalSupplyUsdCents),
    },
    {
      key: 'collateral',
      label: t('statsPage.walletsTable.columns.collateral'),
      selectOptionLabel: t('statsPage.walletsTable.columns.collateral'),
      align: 'right',
      sortable: true,
      renderCell: wallet => formatUsdCents(wallet.totalCollateralUsdCents),
    },
    {
      key: 'borrow',
      label: (
        <div className="flex items-center gap-x-1">
          <span>{t('statsPage.walletsTable.columns.borrow')}</span>
          <InfoIcon tooltip={t('statsPage.walletsTable.columns.borrowTooltip')} />
        </div>
      ),
      selectOptionLabel: t('statsPage.walletsTable.columns.borrow'),
      align: 'right',
      sortable: true,
      renderCell: wallet =>
        formatRoundedUsdCents({
          usdCents: wallet.totalBorrowUsdCents,
          isAmountPositive: hasDebt(wallet),
        }),
    },
    {
      key: 'vaiDebt',
      label: t('statsPage.walletsTable.columns.vaiDebt'),
      selectOptionLabel: t('statsPage.walletsTable.columns.vaiDebt'),
      align: 'right',
      renderCell: wallet =>
        hasVaiDebt(wallet)
          ? formatRoundedUsdCents({
              usdCents: wallet.vaiDebtUsdCents ?? '0',
              isAmountPositive: true,
            })
          : PLACEHOLDER_KEY,
    },
    {
      key: 'healthFactor',
      label: t('statsPage.walletsTable.columns.healthFactor'),
      selectOptionLabel: t('statsPage.walletsTable.columns.healthFactor'),
      align: 'right',
      sortable: true,
      renderCell: wallet =>
        hasDebt(wallet) ? (
          <HealthFactorPill
            factor={convertHealthFactorMantissaToNumber(wallet.healthFactorMantissa)}
            hasFixedDecimals
          />
        ) : (
          '-'
        ),
    },
    {
      key: 'eModeGroup',
      label: t('statsPage.walletsTable.columns.eModeGroup'),
      selectOptionLabel: t('statsPage.walletsTable.columns.eModeGroup'),
      renderCell: ({ emodeGroupId }) =>
        !emodeGroupId || emodeGroupId === NO_EMODE_GROUP_ID
          ? PLACEHOLDER_KEY
          : eModeGroupLabelById.get(emodeGroupId) ?? emodeGroupId,
    },
    {
      key: 'liquidity',
      label: t('statsPage.walletsTable.columns.liquidity'),
      selectOptionLabel: t('statsPage.walletsTable.columns.liquidity'),
      align: 'right',
      renderCell: wallet => formatNullableUsdCents(wallet.liquidityUsdCents),
    },
    {
      key: 'shortfall',
      label: t('statsPage.walletsTable.columns.shortfall'),
      selectOptionLabel: t('statsPage.walletsTable.columns.shortfall'),
      align: 'right',
      renderCell: wallet => formatNullableUsdCents(wallet.shortfallUsdCents),
    },
    {
      key: 'badDebt',
      label: t('statsPage.walletsTable.columns.badDebt'),
      selectOptionLabel: t('statsPage.walletsTable.columns.badDebt'),
      align: 'right',
      sortable: true,
      renderCell: wallet => formatUsdCents(wallet.badDebtUsdCents),
    },
    {
      key: 'badDebtDuration',
      label: t('statsPage.walletsTable.columns.badDebtDuration'),
      selectOptionLabel: t('statsPage.walletsTable.columns.badDebtDuration'),
      align: 'right',
      sortable: true,
      renderCell: wallet =>
        formatBadDebtDuration(wallet.badDebtStartedAt, wallet.badDebtStartedAtIsFloor),
    },
    {
      key: 'suppliedAssets',
      label: t('statsPage.walletsTable.columns.suppliedAssets'),
      selectOptionLabel: t('statsPage.walletsTable.columns.suppliedAssets'),
      renderCell: wallet => renderTokenIcons(getPositionTokens(wallet, 'supplyUsdCents')),
    },
    {
      key: 'borrowedAssets',
      label: t('statsPage.walletsTable.columns.borrowedAssets'),
      selectOptionLabel: t('statsPage.walletsTable.columns.borrowedAssets'),
      renderCell: wallet =>
        renderTokenIcons([
          ...getPositionTokens(wallet, 'borrowUsdCents'),
          hasVaiDebt(wallet) ? vai : undefined,
        ]),
    },
  ];

  const orderByColumn = columns.find(column => column.key === orderBy);
  const tableOrder = orderByColumn && { orderBy: orderByColumn, orderDirection: order };

  const handleOrderChange = ({
    orderBy: column,
    orderDirection,
  }: Order<ApiRiskDashboardWallet>) => {
    if (!isOrderByKey(column.key)) {
      return;
    }
    setOrderBy(column.key);
    setOrder(orderDirection);
    onPageChange(0);
  };

  let placeholder: React.ReactNode;
  if (isError) {
    placeholder = t('statsPage.walletsTable.unavailable');
  } else if (!isLoading && wallets.length === 0) {
    placeholder = (
      <NoResults
        iconName="wallet"
        title={t('statsPage.walletsTable.noData')}
        onReset={onResetFilters}
      />
    );
  }

  return (
    <div ref={containerRef} className="flex flex-1 flex-col justify-between">
      <StatsTable
        header={
          <div className="flex flex-wrap items-center justify-between gap-x-4">
            {data?.asOf && <UpdatedAtLabel asOf={data.asOf} />}
            <p className="text-b2r text-secondary">
              {t('statsPage.walletsTable.oneRowPerWalletAndPool')}
            </p>
          </div>
        }
        columns={columns}
        data={wallets}
        isFetching={isLoading}
        rowKeyExtractor={wallet =>
          `wallets-table-row-${wallet.address}-${wallet.comptrollerAddress ?? ''}`
        }
        order={tableOrder}
        onOrderChange={handleOrderChange}
        placeholder={placeholder}
      />

      <Pagination
        itemsCount={data?.total ?? 0}
        itemsPerPageCount={ROWS_PER_PAGE}
        paramKey={WALLETS_PAGE_PARAM_KEY}
        onChange={onPageChange}
        scrollToRef={containerRef}
        className="[&>*:last-child]:mr-0"
      />
    </div>
  );
};
