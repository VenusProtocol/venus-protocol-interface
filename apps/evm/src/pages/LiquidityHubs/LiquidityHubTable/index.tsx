import { useGetPool } from 'clients/api';
import {
  Apy,
  InfoIcon,
  LayeredValues,
  NoResults,
  type Order,
  Table,
  type TableColumn,
  type TableProps,
  TableRowControl,
  TokenIconWithSymbol,
  YieldGroups,
} from 'components';
import { routes } from 'constants/routing';
import { Controls } from 'containers/Controls';
import { LiquidityHubFormModal } from 'containers/LiquidityHubFormModal';
import { useChain } from 'hooks/useChain';
import { useUserChainSettings } from 'hooks/useUserChainSettings';
import { useAnalytics } from 'libs/analytics';
import { useTranslation } from 'libs/translations';
import { useAccountAddress } from 'libs/wallet';
import { useState } from 'react';
import type { LiquidityHub } from 'types';
import {
  areTokensEqual,
  compareBigNumbers,
  formatCentsToReadableValue,
  formatTokensToReadableValue,
  getCombinedApy,
} from 'utilities';

export interface LiquidityHubTableProps
  extends Omit<TableProps<LiquidityHub>, 'columns' | 'rowKeyExtractor'> {}

export const LiquidityHubTable: React.FC<LiquidityHubTableProps> = ({
  className,
  data,
  isFetching,
  ...otherProps
}) => {
  const { t, Trans } = useTranslation();
  const { captureAnalyticEvent } = useAnalytics();

  const [userChainSettings, setUserChainSettings] = useUserChainSettings();

  const { corePoolComptrollerContractAddress } = useChain();
  const { accountAddress } = useAccountAddress();
  const { data: getPoolData } = useGetPool({
    poolComptrollerAddress: corePoolComptrollerContractAddress,
    accountAddress,
  });

  const [searchValue, setSearchValue] = useState('');
  const [selectedLiquidityHub, setSelectedLiquidityHub] = useState<LiquidityHub>();

  const handleCloseLiquidityHubModal = () => setSelectedLiquidityHub(undefined);

  const captureHubSelectedAnalyticEvent = (liquidityHub: LiquidityHub) =>
    captureAnalyticEvent('hub_selected', {
      variant: 'liquidity_hubs_table',
      assetSymbol: liquidityHub.vhToken.underlyingToken.symbol,
    });

  const renderRowControl = (liquidityHub: LiquidityHub) => {
    const handleRowControlClick = (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();

      captureHubSelectedAnalyticEvent(liquidityHub);
      setSelectedLiquidityHub(liquidityHub);
    };

    return <TableRowControl className="-ml-6" onClick={handleRowControlClick} />;
  };

  const query = searchValue.trim();

  const filteredData = data.filter(row => {
    // Handle user settings
    if (
      userChainSettings.showUserLiquidityHubAssetsOnly &&
      !row.userSupplyBalanceCents?.isGreaterThan(0) &&
      !row.userWalletBalanceCents?.isGreaterThan(0) &&
      !getPoolData?.pool.assets.some(
        asset =>
          areTokensEqual(asset.vToken.underlyingToken, row.vhToken.underlyingToken) &&
          asset.userSupplyBalanceCents.isGreaterThan(0),
      )
    ) {
      return;
    }

    // Handle search
    return !query || row.vhToken.underlyingToken.symbol.toLowerCase().includes(query.toLowerCase());
  });

  const columns: TableColumn<LiquidityHub>[] = [
    {
      key: 'asset',
      label: t('liquidityHubs.table.columns.asset'),
      selectOptionLabel: t('liquidityHubs.table.columns.asset'),
      renderCell: ({ vhToken }) => (
        <TokenIconWithSymbol
          token={vhToken.underlyingToken}
          size="xl"
          symbolClassName="font-normal group-hover:font-semibold"
        />
      ),
    },
    {
      key: 'totalSupply',
      label: t('liquidityHubs.table.columns.totalSupply'),
      selectOptionLabel: t('liquidityHubs.table.columns.totalSupply'),
      align: 'right',
      sortRows: (rowA, rowB, direction) =>
        compareBigNumbers(rowA.supplyBalanceCents, rowB.supplyBalanceCents, direction),
      renderCell: ({ vhToken, supplyBalanceTokens, supplyBalanceCents }) => (
        <LayeredValues
          topValue={formatTokensToReadableValue({
            value: supplyBalanceTokens,
            token: vhToken.underlyingToken,
            addSymbol: false,
          })}
          bottomValue={formatCentsToReadableValue({
            value: supplyBalanceCents,
          })}
        />
      ),
    },
    {
      key: 'exposure',
      label: (
        <Trans
          i18nKey="liquidityHubs.table.columns.exposure.title"
          components={{
            InfoIcon: (
              <InfoIcon
                tooltip={t('liquidityHubs.table.columns.exposure.tooltip')}
                className="align-sub ml-1"
              />
            ),
          }}
        />
      ),
      selectOptionLabel: t('liquidityHubs.table.columns.exposure.selectionOptionLabel'),
      align: 'right',
      renderCell: ({ yieldGroups }) => <YieldGroups yieldGroups={yieldGroups} />,
    },
    {
      key: 'supplyApy',
      label: t('liquidityHubs.table.columns.supplyApy'),
      selectOptionLabel: t('liquidityHubs.table.columns.supplyApy'),
      align: 'right',
      sortRows: (rowA, rowB, direction) =>
        compareBigNumbers(
          getCombinedApy({
            type: 'supply',
            baseApyPercentage: rowA.supplyApyPercentage,
            tokenDistributions: rowA.supplyTokenDistributions,
          }).totalApyPercentage,
          getCombinedApy({
            type: 'supply',
            baseApyPercentage: rowB.supplyApyPercentage,
            tokenDistributions: rowB.supplyTokenDistributions,
          }).totalApyPercentage,
          direction,
        ),
      renderCell: ({
        vhToken,
        supplyApyPercentage,
        supplyTokenDistributions,
        userSupplyBalanceTokens,
        vhMarketVTokenAddress,
      }) => (
        <Apy
          className="font-semibold"
          type="supply"
          token={vhToken.underlyingToken}
          baseApyPercentage={supplyApyPercentage}
          tokenDistributions={supplyTokenDistributions}
          userBalanceTokens={userSupplyBalanceTokens}
          vTokenAddress={vhMarketVTokenAddress}
          isLiquidityHub
        />
      ),
    },
    {
      key: 'liquidity',
      label: t('liquidityHubs.table.columns.liquidity'),
      selectOptionLabel: t('liquidityHubs.table.columns.liquidity'),
      align: 'right',
      sortRows: (rowA, rowB, direction) =>
        compareBigNumbers(rowA.liquidityCents, rowB.liquidityCents, direction),
      renderCell: ({ vhToken, liquidityTokens, liquidityCents }) => (
        <LayeredValues
          topValue={formatTokensToReadableValue({
            value: liquidityTokens,
            token: vhToken.underlyingToken,
            addSymbol: false,
          })}
          bottomValue={formatCentsToReadableValue({
            value: liquidityCents,
          })}
        />
      ),
    },
  ];

  const initialOrder: Order<LiquidityHub> = {
    orderBy: columns[3],
    orderDirection: 'desc',
  };

  const getRowHref = (row: LiquidityHub) =>
    routes.liquidityHub.path.replace(':vhTokenAddress', row.vhToken.address);

  const handleRowClick = (_e: React.MouseEvent<HTMLDivElement>, row: LiquidityHub) =>
    captureHubSelectedAnalyticEvent(row);

  const placeholder = !isFetching &&
    (!!query || userChainSettings.showUserLiquidityHubAssetsOnly) && (
      <NoResults
        iconName="market"
        title={t('liquidityHubs.table.noResults')}
        onReset={() => {
          setSearchValue('');
          setUserChainSettings({ showUserLiquidityHubAssetsOnly: false });
        }}
      />
    );

  return (
    <>
      <Table
        data={filteredData}
        columns={columns}
        rowKeyExtractor={row => row.vhToken.address}
        controls
        tableLayout="auto"
        breakpoint="md"
        size="compact"
        hideCardDelimiter
        className={className}
        renderRowControl={renderRowControl}
        initialOrder={initialOrder}
        getRowHref={getRowHref}
        rowOnClick={handleRowClick}
        isFetching={isFetching}
        placeholder={placeholder}
        header={
          <Controls
            searchValue={searchValue}
            onSearchValueChange={setSearchValue}
            showPausedAssetsToggle={false}
            userAssetsSettingKey="showUserLiquidityHubAssetsOnly"
            searchInputPlaceholder={t('liquidityHubs.table.search.placeholder')}
          />
        }
        {...otherProps}
      />

      {selectedLiquidityHub && (
        <LiquidityHubFormModal
          vhToken={selectedLiquidityHub.vhToken}
          handleClose={handleCloseLiquidityHubModal}
        />
      )}
    </>
  );
};
