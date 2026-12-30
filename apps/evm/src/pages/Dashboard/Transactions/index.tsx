import {
  useGetAccountTransactionHistory,
  useGetLiquidityHubs,
  useGetPools,
  useGetSmartDcaPairs,
  useGetSpokePools,
} from 'clients/api';
import {
  Pagination,
  Select,
  type SelectOption,
  TokenIconWithSymbol,
  TransactionsList,
} from 'components';
import { NULL_ADDRESS } from 'constants/address';
import { MARKET_TX_TYPES, SMART_DCA_TX_TYPES, TX_TYPES } from 'constants/marketTxTypes';
import { useIsFeatureEnabled } from 'hooks/useIsFeatureEnabled';
import { useTranslation } from 'libs/translations';
import { useAccountAddress, useChainId } from 'libs/wallet';
import { useEffect, useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router';
import { type Token, TransactionPoolType } from 'types';
import { getTransactionName } from 'utilities';
import { type Address, isAddress } from 'viem';

const FIRST_PAGE = 1;
const ITEMS_PER_PAGE_COUNT = 20;
const ALL_OPTION_VALUE = 'all';
const PAGE_PARAM_KEY = 'page';
const TX_TYPE_PARAM_KEY = 'txType';
const CONTRACT_ADDRESS_PARAM_KEY = 'contractAddress';
const SPOKE_TX_TYPE_PREFIX = 'spoke-';
const SMART_DCA_SOURCE_PREFIX = 'smart-dca-';

export const Transactions: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { chainId } = useChainId();
  const isSpokeFeatureEnabled = useIsFeatureEnabled({ name: 'spoke' });

  // The URL page is 1-based and user-editable, so we guard against invalid values
  // (non-numeric, non-integer, below 1) and fall back to the first page. The upper
  // bound (page above the total) is handled by the Pagination component.
  const pageStr = searchParams.get(PAGE_PARAM_KEY);
  const parsedPage = pageStr === null ? undefined : Number(pageStr);
  const isValidPage =
    parsedPage !== undefined && Number.isInteger(parsedPage) && parsedPage >= FIRST_PAGE;
  const page = isValidPage ? parsedPage : FIRST_PAGE;

  const txTypeStr = searchParams.get(TX_TYPE_PARAM_KEY) ?? ALL_OPTION_VALUE;
  const spokeTxType = isSpokeFeatureEnabled
    ? MARKET_TX_TYPES.find(type => `${SPOKE_TX_TYPE_PREFIX}${type}` === txTypeStr)
    : undefined;
  const txType = spokeTxType ?? TX_TYPES.find(type => type === txTypeStr);
  const selectedTxType = txType ? txTypeStr : ALL_OPTION_VALUE;
  const selectedTransactionTypes = txType ? [txType] : TX_TYPES;
  const isMarketTxType = MARKET_TX_TYPES.some(type => type === txType);

  let poolType: TransactionPoolType | undefined;

  if (isSpokeFeatureEnabled && isMarketTxType) {
    poolType = spokeTxType ? TransactionPoolType.Spoke : TransactionPoolType.Core;
  }

  const selectedContractAddress = searchParams.get(CONTRACT_ADDRESS_PARAM_KEY)
    ? (searchParams.get(CONTRACT_ADDRESS_PARAM_KEY) as Address)
    : ALL_OPTION_VALUE;
  const selectedSmartDcaPairId = selectedContractAddress.startsWith(SMART_DCA_SOURCE_PREFIX)
    ? Number(selectedContractAddress.slice(SMART_DCA_SOURCE_PREFIX.length))
    : undefined;

  const setTxType = (newTxType: string) =>
    setSearchParams(currentSearchParams => ({
      ...Object.fromEntries(currentSearchParams),
      [TX_TYPE_PARAM_KEY]: newTxType,
      // Reset page
      [PAGE_PARAM_KEY]: String(FIRST_PAGE),
    }));

  const setSelectedContractAddress = (newContractAddress: string) =>
    setSearchParams(currentSearchParams => ({
      ...Object.fromEntries(currentSearchParams),
      [CONTRACT_ADDRESS_PARAM_KEY]: newContractAddress,
      // Reset page
      [PAGE_PARAM_KEY]: String(FIRST_PAGE),
    }));

  const setPage = (newPage: string) =>
    setSearchParams(currentSearchParams => ({
      ...Object.fromEntries(currentSearchParams),
      [PAGE_PARAM_KEY]: newPage,
    }));

  // Fall back to the first page when the page param is present but invalid (e.g. 0 or negative)
  useEffect(() => {
    if (pageStr !== null && !isValidPage) {
      setSearchParams(
        currentSearchParams => ({
          ...Object.fromEntries(currentSearchParams),
          [PAGE_PARAM_KEY]: String(FIRST_PAGE),
        }),
        { replace: true },
      );
    }
  }, [pageStr, isValidPage, setSearchParams]);

  // Reset search params when detecting chain switch.
  const chainIdRef = useRef(chainId);
  useEffect(() => {
    if (chainId !== chainIdRef.current) {
      setSearchParams(currentSearchParams => ({
        ...Object.fromEntries(currentSearchParams),
        [TX_TYPE_PARAM_KEY]: ALL_OPTION_VALUE,
        [CONTRACT_ADDRESS_PARAM_KEY]: ALL_OPTION_VALUE,
        [PAGE_PARAM_KEY]: ALL_OPTION_VALUE,
      }));

      chainIdRef.current = chainId;
    }
  }, [chainId, setSearchParams]);

  const { t } = useTranslation();
  const { accountAddress } = useAccountAddress();
  const { data: poolData, isLoading: arePoolsLoading } = useGetPools({
    accountAddress,
    includeIsolatedPools: true,
  });
  const isTransactionHistoryFeatureEnabled = useIsFeatureEnabled({
    name: 'transactionHistory',
  });
  const isLiquidityHubFeatureEnabled = useIsFeatureEnabled({
    name: 'liquidityHub',
  });
  const isSmartDcaFeatureEnabled = useIsFeatureEnabled({ name: 'smartDca' });
  const { data: getSmartDcaPairsData, isLoading: areSmartDcaPairsLoading } = useGetSmartDcaPairs();

  const {
    data: getLiquidityHubsData = {
      liquidityHubs: [],
    },
    isLoading: areLiquidityHubsLoading,
  } = useGetLiquidityHubs({
    accountAddress,
  });
  const { liquidityHubs } = getLiquidityHubsData;

  const { data: getSpokePoolsData, isLoading: areSpokePoolsLoading } = useGetSpokePools({
    accountAddress,
  });

  const {
    data: historicalTxsData,
    isLoading: areHistoricalTxsLoading,
    error: historicalTxsError,
    refetch: refetchHistoricalTxs,
  } = useGetAccountTransactionHistory(
    {
      accountAddress: accountAddress || NULL_ADDRESS,
      page,
      contractAddress: isAddress(selectedContractAddress) ? selectedContractAddress : undefined,
      smartDcaPairId: selectedSmartDcaPairId,
      types: selectedTransactionTypes,
      poolType,
    },
    {
      enabled: !!accountAddress && isTransactionHistoryFeatureEnabled,
    },
  );
  const hasFailedToLoadHistory = !!historicalTxsError && !historicalTxsData;

  const txTypeSelectOptions: SelectOption<string>[] = [
    {
      label: t('account.transactions.selects.txType.all'),
      value: ALL_OPTION_VALUE,
    },
    ...MARKET_TX_TYPES.map(type => ({
      label: getTransactionName({ type, t }),
      value: type,
    })),
    ...(isSpokeFeatureEnabled
      ? MARKET_TX_TYPES.map(type => ({
          label: getTransactionName({ type, t, isSpoke: true }),
          value: `${SPOKE_TX_TYPE_PREFIX}${type}`,
        }))
      : []),
    ...TX_TYPES.filter(
      type =>
        !MARKET_TX_TYPES.some(marketType => marketType === type) &&
        (isSmartDcaFeatureEnabled || !SMART_DCA_TX_TYPES.some(dcaType => dcaType === type)),
    ).map(type => ({
      label: getTransactionName({ type, t }),
      value: type,
    })),
  ];

  const sourceSelectOptions = useMemo(() => {
    const allOption: SelectOption<string> = {
      label: t('account.transactions.selects.source.all'),
      value: ALL_OPTION_VALUE,
    };

    const allAssets = [
      ...(poolData?.pools ?? []),
      ...(getSpokePoolsData?.spokePools ?? []),
    ].flatMap(p =>
      p.assets.map(a => ({
        ...a,
        poolName: p.name,
      })),
    );

    const otherOptions: SelectOption<string>[] = [];
    const tokenOptions: Token[] = allAssets
      .map(a => ({
        symbol: `${a.vToken.underlyingToken.symbol} - ${a.poolName}`,
        iconSrc: a.vToken.underlyingToken.iconSrc,
        address: a.vToken.address,
        decimals: a.vToken.decimals,
        chainId: a.vToken.chainId,
      }))
      .sort((a, b) => a.symbol.localeCompare(b.symbol));

    if (isLiquidityHubFeatureEnabled) {
      const liquidityHubLabel = t('layouts.menu.markets.liquidityHub.label');

      liquidityHubs.forEach(liquidityHub => {
        const { vhToken } = liquidityHub;

        tokenOptions.push({
          symbol: `${vhToken.underlyingToken.symbol} - ${liquidityHubLabel}`,
          iconSrc: vhToken.underlyingToken.iconSrc,
          address: vhToken.address,
          decimals: vhToken.decimals,
          chainId: vhToken.chainId,
        });
      });

      tokenOptions.sort((a, b) => a.symbol.localeCompare(b.symbol));
    }

    if (isSmartDcaFeatureEnabled) {
      (getSmartDcaPairsData?.allPairs ?? []).forEach(pair => {
        tokenOptions.push({
          symbol: t('account.transactions.selects.source.smartDcaPair', {
            stableSymbol: pair.stableToken.symbol,
            assetSymbol: pair.assetToken.symbol,
          }),
          iconSrc: pair.assetToken.iconSrc,
          address: `${SMART_DCA_SOURCE_PREFIX}${pair.pairId}` as Address,
          decimals: pair.assetToken.decimals,
          chainId: pair.assetToken.chainId,
        });
      });

      tokenOptions.sort((a, b) => a.symbol.localeCompare(b.symbol));
    }

    for (const tokenOption of tokenOptions) {
      otherOptions.push({
        label: (
          <TokenIconWithSymbol
            token={tokenOption}
            symbolClassName="whitespace-normal! [overflow-wrap:anywhere]"
          />
        ),
        value: tokenOption.address,
      });
    }

    return [allOption, ...otherOptions];
  }, [
    t,
    poolData,
    getSpokePoolsData,
    liquidityHubs,
    isLiquidityHubFeatureEnabled,
    isSmartDcaFeatureEnabled,
    getSmartDcaPairsData,
  ]);

  const areSourceSelectOptionsLoading =
    arePoolsLoading ||
    areSpokePoolsLoading ||
    (isLiquidityHubFeatureEnabled && areLiquidityHubsLoading) ||
    (isSmartDcaFeatureEnabled && areSmartDcaPairsLoading);

  // Reset contract address filter if the value in the URL is incorrect
  useEffect(() => {
    if (
      !areSourceSelectOptionsLoading &&
      !sourceSelectOptions.find(option => option.value === selectedContractAddress)
    ) {
      setSearchParams(currentSearchParams => {
        currentSearchParams.delete(CONTRACT_ADDRESS_PARAM_KEY);

        return Object.fromEntries(currentSearchParams);
      });
    }
  }, [
    areSourceSelectOptionsLoading,
    selectedContractAddress,
    sourceSelectOptions,
    setSearchParams,
  ]);

  const containerRef = useRef<HTMLElement>(null);

  const isHistoryEmpty =
    !areHistoricalTxsLoading &&
    !hasFailedToLoadHistory &&
    !historicalTxsData?.count &&
    selectedTxType === ALL_OPTION_VALUE &&
    selectedContractAddress === ALL_OPTION_VALUE;

  return (
    <section
      ref={containerRef}
      aria-label={t('account.tabs.transactions')}
      className="flex flex-col gap-6"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between lg:gap-4">
        <h2 className="text-p1s">{t('account.tabs.transactions')}</h2>

        {accountAddress && !isHistoryEmpty && (
          <div className="flex gap-3 lg:gap-4">
            <Select
              className="min-w-0 flex-1 sm:w-60 sm:flex-none lg:w-70"
              size="medium"
              variant="raised"
              placeLabelToLeft
              options={txTypeSelectOptions}
              optionClassName="h-auto min-h-12 px-3 scrollbar-track-cards"
              wrapLabels
              dropdownClassName="overflow-auto max-h-70 scrollbar-thin scrollbar-track-cards scrollbar-thumb-grey"
              buttonClassName="h-auto min-h-12 min-w-0 px-3 py-3"
              value={selectedTxType}
              onChange={newValue => setTxType(newValue.toString())}
            />

            <Select
              className="min-w-0 flex-1 sm:w-60 sm:flex-none lg:w-70"
              size="medium"
              variant="raised"
              placeLabelToLeft
              options={sourceSelectOptions}
              optionClassName="h-auto min-h-12 px-3 scrollbar-track-cards"
              wrapLabels
              dropdownClassName="overflow-y-auto max-h-70 scrollbar-thin scrollbar-track-cards scrollbar-thumb-grey sm:min-w-68"
              buttonClassName="h-auto min-h-12 min-w-0 px-3 py-3"
              value={selectedContractAddress}
              onChange={newValue => setSelectedContractAddress(newValue.toString())}
            />
          </div>
        )}
      </div>

      <TransactionsList
        transactions={historicalTxsData?.transactions || []}
        isLoading={areHistoricalTxsLoading}
        error={historicalTxsError}
        refetch={refetchHistoricalTxs}
      />

      {!areHistoricalTxsLoading && !hasFailedToLoadHistory && (
        <Pagination
          initialPageIndex={FIRST_PAGE}
          itemsCount={historicalTxsData?.count || 0}
          itemsPerPageCount={ITEMS_PER_PAGE_COUNT}
          onChange={newValue => setPage(newValue.toString())}
          scrollToRef={containerRef}
          showSinglePage
        />
      )}
    </section>
  );
};
