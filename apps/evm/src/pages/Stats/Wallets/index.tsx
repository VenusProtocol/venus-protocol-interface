import { useMemo, useState } from 'react';

import { type RiskDashboardWalletsRiskStatus, useGetPool } from 'clients/api';
import { Select, TextField } from 'components';
import { useChain } from 'hooks/useChain';
import { useUrlPagination } from 'hooks/useUrlPagination';
import { useTranslation } from 'libs/translations';
import { getAddress, isAddress } from 'viem';
import { StatsSections } from '../StatsSections';
import { useGetMarketLabel } from '../useGetMarketLabel';
import { useGetSpokeMarkets } from '../useGetSpokeMarkets';
import { AssetMultiSelect, type AssetMultiSelectOption } from './AssetMultiSelect';
import { WALLETS_PAGE_PARAM_KEY, WalletsTable } from './WalletsTable';

const ADDRESS_LENGTH = 42;

const getSearchedAccountAddress = (searchValue: string) => {
  const trimmedSearchValue = searchValue.trim();
  return isAddress(trimmedSearchValue, { strict: false })
    ? trimmedSearchValue.toLowerCase()
    : undefined;
};

export const Wallets: React.FC = () => {
  const { t } = useTranslation();
  const { currentPage, setCurrentPage } = useUrlPagination({
    paramKey: WALLETS_PAGE_PARAM_KEY,
  });

  const [riskStatus, setRiskStatus] = useState<RiskDashboardWalletsRiskStatus | ''>('');
  const [searchValue, setSearchValue] = useState('');
  const [marketAddresses, setMarketAddresses] = useState<string[]>([]);
  const [suppliedMarketAddresses, setSuppliedMarketAddresses] = useState<string[]>([]);
  const [borrowedMarketAddresses, setBorrowedMarketAddresses] = useState<string[]>([]);

  // The wallets data covers the Core Pool and the spoke pools
  const { corePoolComptrollerContractAddress } = useChain();
  const { data: corePoolData } = useGetPool({
    poolComptrollerAddress: corePoolComptrollerContractAddress,
  });
  const spokeMarkets = useGetSpokeMarkets();
  const getMarketLabel = useGetMarketLabel();
  const assetOptions = useMemo<AssetMultiSelectOption[]>(() => {
    const corePoolOptions = (corePoolData?.pool?.assets ?? []).map(({ vToken }) => ({
      value: getAddress(vToken.address),
      label: vToken.underlyingToken.symbol,
      iconSrc: vToken.underlyingToken.iconSrc,
    }));
    const spokeMarketOptions = Array.from(spokeMarkets, ([marketAddress, { token }]) => ({
      value: marketAddress,
      label: getMarketLabel(marketAddress),
      iconSrc: token.iconSrc,
    }));

    return [...corePoolOptions, ...spokeMarketOptions].sort((a, b) =>
      a.label.localeCompare(b.label),
    );
  }, [corePoolData, spokeMarkets, getMarketLabel]);

  const searchedAccountAddress = getSearchedAccountAddress(searchValue);
  const accountAddresses = searchedAccountAddress ? [searchedAccountAddress] : [];

  const handleRiskStatusChange = (value: string | number) => {
    const selectedOption = riskStatusOptions.find(option => option.value === value);
    if (!selectedOption) {
      return;
    }
    setRiskStatus(selectedOption.value);
    setCurrentPage(0);
  };

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newSearchValue = event.currentTarget.value;
    setSearchValue(newSearchValue);

    // Each page change adds a browser history entry
    if (getSearchedAccountAddress(newSearchValue) !== searchedAccountAddress && currentPage !== 0) {
      setCurrentPage(0);
    }
  };

  const handleMarketChange = (values: string[]) => {
    setMarketAddresses(values);
    setCurrentPage(0);
  };

  const handleSuppliedChange = (values: string[]) => {
    setSuppliedMarketAddresses(values);
    setCurrentPage(0);
  };

  const hasActiveFilters =
    riskStatus !== '' ||
    searchValue !== '' ||
    marketAddresses.length > 0 ||
    suppliedMarketAddresses.length > 0 ||
    borrowedMarketAddresses.length > 0 ||
    currentPage !== 0;

  const handleResetFilters = () => {
    setRiskStatus('');
    setSearchValue('');
    setMarketAddresses([]);
    setSuppliedMarketAddresses([]);
    setBorrowedMarketAddresses([]);
    setCurrentPage(0);
  };

  const handleBorrowedChange = (values: string[]) => {
    setBorrowedMarketAddresses(values);
    setCurrentPage(0);
  };

  const riskStatusOptions: { value: RiskDashboardWalletsRiskStatus | ''; label: string }[] = [
    { value: '', label: t('statsPage.walletsTable.riskStatus.all') },
    { value: 'no_risk', label: t('statsPage.walletsTable.riskStatus.noRisk') },
    { value: 'at_risk', label: t('statsPage.walletsTable.riskStatus.atRisk') },
    {
      value: 'eligible_for_liquidation',
      label: t('statsPage.walletsTable.riskStatus.eligibleForLiquidation'),
    },
    { value: 'bad_debt', label: t('statsPage.walletsTable.riskStatus.badDebt') },
  ];

  return (
    <StatsSections>
      <div className="flex flex-wrap items-end gap-3">
        <Select
          label={t('statsPage.walletsTable.filters.riskStatus')}
          value={riskStatus}
          options={riskStatusOptions}
          onChange={handleRiskStatusChange}
        />

        <AssetMultiSelect
          label={t('statsPage.walletsTable.filters.market')}
          options={assetOptions}
          selectedValues={marketAddresses}
          onChange={handleMarketChange}
        />

        <AssetMultiSelect
          label={t('statsPage.walletsTable.filters.suppliedAssets')}
          options={assetOptions}
          selectedValues={suppliedMarketAddresses}
          onChange={handleSuppliedChange}
        />

        <AssetMultiSelect
          label={t('statsPage.walletsTable.filters.borrowedAssets')}
          options={assetOptions}
          selectedValues={borrowedMarketAddresses}
          onChange={handleBorrowedChange}
        />

        <TextField
          size="xs"
          value={searchValue}
          onChange={handleSearchChange}
          placeholder={t('statsPage.walletsTable.filters.searchPlaceholder')}
          leftIconSrc="magnifier"
          hasError={searchValue.trim().length >= ADDRESS_LENGTH && !searchedAccountAddress}
          className="w-full sm:w-80"
        />
      </div>

      {/* The search matches full addresses only */}
      {searchValue.trim() !== '' && !searchedAccountAddress && (
        <p className="text-b2r text-secondary">
          {t('statsPage.walletsTable.filters.fullAddressRequired')}
        </p>
      )}

      {/* Remount to reset the sort when the risk status changes */}
      <WalletsTable
        key={riskStatus}
        riskStatus={riskStatus === '' ? undefined : riskStatus}
        accountAddresses={accountAddresses}
        marketAddresses={marketAddresses}
        suppliedMarketAddresses={suppliedMarketAddresses}
        borrowedMarketAddresses={borrowedMarketAddresses}
        currentPage={currentPage}
        onPageChange={setCurrentPage}
        onResetFilters={hasActiveFilters ? handleResetFilters : undefined}
      />
    </StatsSections>
  );
};
