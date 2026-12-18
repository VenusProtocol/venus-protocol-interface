import { useState } from 'react';

import { useGetSpokeInterestRateModelKinks, useGetSpokePools } from 'clients/api';
import { type CellProps, MultiSelect, NoResults, Page, PageStatHeader, Spinner } from 'components';
import { PLACEHOLDER_KEY } from 'constants/placeholders';
import { Controls } from 'containers/Controls';
import { useBreakpointUp } from 'hooks/responsive';
import { useUserChainSettings } from 'hooks/useUserChainSettings';
import { useTranslation } from 'libs/translations';
import { useAccountAddress } from 'libs/wallet';
import type { SpokeAsset } from 'types';
import { formatCentsToReadableValue } from 'utilities';

import { SpokePoolCard } from './SpokePoolCard';
import { useFilters } from './useFilters';

const multiSelectClassName = 'sm:flex-1/3 sm:min-w-45 xl:w-60 xl:flex-none';

const SpokePools: React.FC = () => {
  const { t } = useTranslation();
  const [userChainSettings, setUserChainSettings] = useUserChainSettings();
  const [searchValue, setSearchValue] = useState('');
  const { accountAddress } = useAccountAddress();
  const isSmOrUp = useBreakpointUp('sm');
  const { data: getSpokePoolsData, isLoading: isGetSpokePoolsLoading } = useGetSpokePools({
    accountAddress,
  });
  const spokePools = getSpokePoolsData?.spokePools ?? [];
  const totals = getSpokePoolsData?.totals;

  const { data: getSpokeInterestRateModelKinksData } = useGetSpokeInterestRateModelKinks({
    vTokenAddresses: spokePools.flatMap(spokePool =>
      spokePool.assets.filter(asset => asset.isBorrowable).map(asset => asset.vToken.address),
    ),
  });
  const kinkPercentages = getSpokeInterestRateModelKinksData?.kinkPercentages ?? {};

  const {
    loanAssets: loanAssetParams,
    loanAssetOptions,
    setLoanAssets,
    collaterals: collateralParams,
    collateralOptions,
    setCollaterals,
    pools: selectedPools,
    poolOptions,
    setPools,
    reset: resetFilters,
  } = useFilters({ spokePools });

  const selectedLoanAssets = isSmOrUp ? loanAssetParams : [];
  const selectedCollaterals = isSmOrUp ? collateralParams : [];

  const handleResetAll = () => {
    resetFilters();
    setSearchValue('');
    setUserChainSettings({ showUserSpokeAssetsOnly: false });
  };

  const cells: CellProps[] = [
    {
      label: t('spokePools.stats.totalBorrow'),
      value: formatCentsToReadableValue({ value: totals?.totalBorrowCents }),
    },
    {
      label: t('spokePools.stats.availableLiquidity'),
      value: formatCentsToReadableValue({ value: totals?.availableLiquidityCents }),
    },
    {
      label: t('spokePools.stats.pools'),
      value: totals?.poolCount ?? PLACEHOLDER_KEY,
    },
  ];

  const matchesSearch = (asset: SpokeAsset) =>
    asset.vToken.underlyingToken.symbol.toLowerCase().includes(searchValue.toLowerCase());

  const isVisible = (asset: SpokeAsset) =>
    userChainSettings.showPausedSpokeAssets || !asset.isInactive;

  // Empty group means no constraint; OR within, AND across groups
  const filteredSpokePools = spokePools
    .map(spokePool => {
      const visibleAssets = spokePool.assets.filter(isVisible);
      const loanAssets = visibleAssets.filter(asset => asset.isBorrowable);
      const collaterals = visibleAssets.filter(asset => !asset.isBorrowable);

      return { spokePool, loanAssets, collaterals };
    })
    .filter(({ spokePool, loanAssets, collaterals }) => {
      if (selectedPools.length > 0 && !selectedPools.includes(spokePool.name)) {
        return false;
      }

      if (
        selectedCollaterals.length > 0 &&
        !collaterals.some(asset =>
          selectedCollaterals.includes(asset.vToken.underlyingToken.symbol),
        )
      ) {
        return false;
      }

      if (
        userChainSettings.showUserSpokeAssetsOnly &&
        !spokePool.assets.some(
          asset =>
            asset.userSupplyBalanceTokens.isGreaterThan(0) ||
            asset.userBorrowBalanceTokens.isGreaterThan(0) ||
            (!asset.isBorrowable && asset.userWalletBalanceTokens.isGreaterThan(0)),
        )
      ) {
        return false;
      }

      return loanAssets.length > 0;
    })
    .map(({ spokePool, loanAssets, collaterals }) => ({
      spokePool,
      collaterals,
      loanAssets: loanAssets.filter(asset => {
        if (
          selectedLoanAssets.length > 0 &&
          !selectedLoanAssets.includes(asset.vToken.underlyingToken.symbol)
        ) {
          return false;
        }

        return (
          !searchValue ||
          matchesSearch(asset) ||
          collaterals.some(collateral => matchesSearch(collateral))
        );
      }),
    }))
    .filter(({ loanAssets }) => loanAssets.length > 0);

  const filters = (
    <div className="w-full sm:flex sm:gap-3 xl:w-fit">
      {isSmOrUp && (
        <>
          <MultiSelect
            className={multiSelectClassName}
            options={loanAssetOptions}
            value={selectedLoanAssets}
            onChange={setLoanAssets}
            placeholder={t('spokePools.filter.allLoanAssets')}
            renderCount={count => t('spokePools.filter.nLoanAssets', { count })}
            title={t('spokePools.filter.selectLoanAssets')}
            resetLabel={t('spokePools.filter.reset')}
            searchPlaceholder={t('spokePools.filter.searchLoanAssets')}
            noResultsLabel={t('multiSelect.noResults')}
            size="xs"
          />

          <MultiSelect
            className={multiSelectClassName}
            options={collateralOptions}
            value={selectedCollaterals}
            onChange={setCollaterals}
            placeholder={t('spokePools.filter.allCollaterals')}
            renderCount={count => t('spokePools.filter.nCollaterals', { count })}
            title={t('spokePools.filter.selectCollaterals')}
            resetLabel={t('spokePools.filter.reset')}
            searchPlaceholder={t('spokePools.filter.searchCollaterals')}
            noResultsLabel={t('multiSelect.noResults')}
            size="xs"
          />
        </>
      )}

      <MultiSelect
        className={multiSelectClassName}
        options={poolOptions}
        value={selectedPools}
        onChange={setPools}
        placeholder={t('spokePools.filter.allPools')}
        renderCount={count => t('spokePools.filter.nPools', { count })}
        title={t('spokePools.filter.selectPools')}
        resetLabel={t('spokePools.filter.reset')}
        searchPlaceholder={t('spokePools.filter.searchPools')}
        noResultsLabel={t('multiSelect.noResults')}
        size="xs"
      />
    </div>
  );

  let poolsDom: React.ReactNode = filteredSpokePools.map(
    ({ spokePool, loanAssets, collaterals }) => (
      <SpokePoolCard
        key={spokePool.comptrollerAddress}
        spokePool={spokePool}
        loanAssets={loanAssets}
        collaterals={collaterals}
        kinkPercentages={kinkPercentages}
      />
    ),
  );

  if (isGetSpokePoolsLoading) {
    poolsDom = <Spinner />;
  } else if (
    filteredSpokePools.length === 0 &&
    (selectedLoanAssets.length > 0 ||
      selectedCollaterals.length > 0 ||
      selectedPools.length > 0 ||
      userChainSettings.showUserSpokeAssetsOnly ||
      !!searchValue)
  ) {
    poolsDom = (
      <NoResults
        iconName="market"
        title={t('spokePools.filter.noResults')}
        onReset={handleResetAll}
      />
    );
  }

  return (
    <Page>
      <div className="space-y-5 sm:space-y-12">
        <PageStatHeader
          title={t('spokePools.header')}
          description={t('spokePools.description')}
          cells={cells}
        />

        <div className="space-y-3">
          <Controls
            searchValue={searchValue}
            onSearchValueChange={setSearchValue}
            searchInputPlaceholder={t('spokePools.filter.searchPlaceholder')}
            showPausedAssetsToggle
            pausedAssetsSettingKey="showPausedSpokeAssets"
            userAssetsSettingKey="showUserSpokeAssetsOnly"
            filters={filters}
          />

          {poolsDom}
        </div>
      </div>
    </Page>
  );
};

export default SpokePools;
