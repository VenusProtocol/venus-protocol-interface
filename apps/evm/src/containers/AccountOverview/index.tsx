import { cn } from '@venusprotocol/ui';
import BigNumber from 'bignumber.js';
import { useState } from 'react';

import {
  type AccountPerformanceHistoryDataPoint,
  type AccountPerformanceHistoryPeriod,
  useGetAccountPerformanceHistory,
  useGetLiquidityHubs,
  useGetPool,
  useGetSmartDcaPairs,
  useGetSmartDcaPlans,
  useGetSpokePools,
  useGetVaults,
} from 'clients/api';
import {
  AccordionAnimatedContent,
  ButtonGroup,
  Cell,
  CellGroup,
  type CellProps,
  Delimiter,
  Icon,
  InfoIcon,
} from 'components';
import { NULL_ADDRESS } from 'constants/address';
import { HidableUserBalance } from 'containers/HidableUserBalance';
import { useChain } from 'hooks/useChain';
import { useGetTradePositions } from 'hooks/useGetTradePositions';
import { useIsFeatureEnabled } from 'hooks/useIsFeatureEnabled';
import { useUserChainSettings } from 'hooks/useUserChainSettings';
import { useTranslation } from 'libs/translations';
import { useStore } from 'store';
import {
  formatCentsToReadableValue,
  formatPercentageToReadableValue,
  isPendleVault,
} from 'utilities';
import type { Address } from 'viem';
import { DollarValueChange } from './DollarValueChange';
import { GridCellGroup } from './GridCellGroup';
import { PerformanceChart } from './PerformanceChart';
import { testIds } from './testIds';
import { useExtractData } from './useExtractData';

export interface AccountOverviewProps extends React.HTMLAttributes<HTMLDivElement> {
  showGraph?: boolean;
  splitLayout?: boolean;
  accountAddress?: Address;
}

export const AccountOverview: React.FC<AccountOverviewProps> = ({
  showGraph = true,
  splitLayout = false,
  accountAddress,
  ...otherProps
}) => {
  const { t } = useTranslation();

  const isVaiFeatureEnabled = useIsFeatureEnabled({
    name: 'vaiRoute',
  });
  const isSpokeFeatureEnabled = useIsFeatureEnabled({
    name: 'spoke',
  });

  const [userChainSettings] = useUserChainSettings();
  const setUserSettings = useStore(state => state.setUserSettings);

  const toggleShowUserBalances = () =>
    setUserSettings({
      settings: {
        doNotShowUserBalances: !userChainSettings.doNotShowUserBalances,
      },
    });

  const { corePoolComptrollerContractAddress } = useChain();

  const periodOptions: { label: string; value: AccountPerformanceHistoryPeriod }[] = [
    {
      label: t('dashboard.overview.periodOption.thirtyDays'),
      value: 'month',
    },
    {
      label: t('dashboard.overview.periodOption.sixMonths'),
      value: 'halfyear',
    },
    {
      label: t('dashboard.overview.periodOption.oneYear'),
      value: 'year',
    },
  ];

  const [selectedPeriod, setSelectedPeriod] = useState<AccountPerformanceHistoryPeriod>(
    periodOptions[0].value,
  );

  const [selectedDataPoint, setSelectedDataPoint] = useState<
    AccountPerformanceHistoryDataPoint | undefined
  >();

  const [isAccordionOpen, setIsAccordionOpen] = useState(false);
  const toggleAccordion = () => setIsAccordionOpen(current => !current);

  const { data: getPoolData, isLoading: isGetPoolLoading } = useGetPool({
    poolComptrollerAddress: corePoolComptrollerContractAddress,
    accountAddress,
  });
  const pool = getPoolData?.pool;

  const {
    data: getVaultsData,
    isLoading: isGetVaultsLoading,
    isUserDataUnavailable: isVaultUserDataUnavailable,
  } = useGetVaults({
    accountAddress,
  });

  const { data: getSpokePoolsData } = useGetSpokePools(
    { accountAddress },
    { enabled: !!accountAddress },
  );

  const isSpokeUserDataAvailable =
    !!getSpokePoolsData &&
    !getSpokePoolsData.spokePools.some(spokePool => spokePool.isUserDataUnavailable);

  const spokePools = isSpokeFeatureEnabled ? getSpokePoolsData?.spokePools ?? [] : [];

  const isAccountDataAvailable =
    !!pool &&
    !!accountAddress &&
    !isVaultUserDataUnavailable &&
    (!isSpokeFeatureEnabled || isSpokeUserDataAvailable);

  const totalSupplyCents = spokePools.reduce(
    (acc, spokePool) => acc.plus(spokePool.userSupplyBalanceCents || 0),
    new BigNumber(pool?.userSupplyBalanceCents || 0),
  );

  const totalBorrowCents = spokePools.reduce(
    (acc, spokePool) => acc.plus(spokePool.userBorrowBalanceCents || 0),
    new BigNumber(pool?.userBorrowBalanceCents || 0),
  );
  const vaults = getVaultsData || [];

  const isLiquidityHubFeatureEnabled = useIsFeatureEnabled({ name: 'liquidityHub' });
  const {
    data: getLiquidityHubsData = { liquidityHubs: [] },
    isLoading: isGetLiquidityHubsLoading,
    isLoadingError: isGetLiquidityHubsLoadingError,
  } = useGetLiquidityHubs(
    {
      accountAddress,
    },
    {
      enabled: isLiquidityHubFeatureEnabled,
    },
  );
  const userLiquidityHubSupplyBalanceCents = getLiquidityHubsData.liquidityHubs.reduce(
    (acc, liquidityHub) => acc.plus(liquidityHub.userVhTokenBalanceCents || 0),
    new BigNumber(0),
  );

  const isSmartDcaFeatureEnabled = useIsFeatureEnabled({ name: 'smartDca' });
  const {
    data: getSmartDcaPlansData,
    isLoading: isGetSmartDcaPlansLoading,
    isLoadingError: isGetSmartDcaPlansLoadingError,
  } = useGetSmartDcaPlans({ accountAddress }, { enabled: isSmartDcaFeatureEnabled });
  const { isLoading: isGetSmartDcaPairsLoading, isLoadingError: isGetSmartDcaPairsLoadingError } =
    useGetSmartDcaPairs();
  const isSmartDcaLoading =
    isSmartDcaFeatureEnabled && (isGetSmartDcaPairsLoading || isGetSmartDcaPlansLoading);
  const isSmartDcaLoadingError =
    isSmartDcaFeatureEnabled && (isGetSmartDcaPairsLoadingError || isGetSmartDcaPlansLoadingError);
  const userSmartDcaBalanceCents = new BigNumber(
    getSmartDcaPlansData?.summary.holdingsCents ?? 0,
  ).plus(getSmartDcaPlansData?.summary.waitingCents ?? 0);
  const isSmartDcaBalanceUnknown =
    isSmartDcaFeatureEnabled &&
    !!getSmartDcaPlansData &&
    (!getSmartDcaPlansData.summary.holdingsCents || !getSmartDcaPlansData.summary.waitingCents);

  const areBalancesLoading =
    isGetPoolLoading || isGetVaultsLoading || isGetLiquidityHubsLoading || isSmartDcaLoading;

  const isTradeFeatureEnabled = useIsFeatureEnabled({ name: 'trade' });
  const { data: getTradePositionsData, isLoading: isGetTradePositionsLoading } =
    useGetTradePositions({
      accountAddress: isTradeFeatureEnabled ? accountAddress : undefined,
    });
  const tradePositions = isTradeFeatureEnabled ? getTradePositionsData.positions : [];

  const isYieldDataAvailable =
    isAccountDataAvailable &&
    !isGetLiquidityHubsLoading &&
    !isGetLiquidityHubsLoadingError &&
    (!isTradeFeatureEnabled || !isGetTradePositionsLoading) &&
    !isSmartDcaLoading &&
    !isSmartDcaLoadingError &&
    !isSmartDcaBalanceUnknown;

  const {
    data: getAccountPerformanceHistoryData,
    refetch: refetchAccountPerformanceHistoryData,
    error: getAccountPerformanceHistoryError,
    isLoading: isGetAccountPerformanceHistoryLoading,
  } = useGetAccountPerformanceHistory(
    {
      accountAddress: accountAddress || NULL_ADDRESS,
      period: selectedPeriod,
    },
    {
      enabled: !!accountAddress,
    },
  );
  const accountPerformanceHistory = getAccountPerformanceHistoryData?.performanceHistory || [];

  const { userDailyEarningsCents, userNetApyPercentage, userTotalVaultStakeCents } = useExtractData(
    {
      pool,
      vaults,
      spokePools,
      liquidityHubs: getLiquidityHubsData.liquidityHubs,
      tradePositions,
      smartDcaPlans: isSmartDcaFeatureEnabled ? getSmartDcaPlansData?.plans : undefined,
    },
  );

  // Pendle deposits are already counted in the pool supply balance
  const userPendleVaultStakeCents = vaults
    .filter(isPendleVault)
    .reduce((acc, vault) => acc.plus(vault.userStakeBalanceCents || 0), new BigNumber(0));

  // Partial balances would understate the total
  const netWorthCents =
    isAccountDataAvailable &&
    !areBalancesLoading &&
    !isGetLiquidityHubsLoadingError &&
    !isSmartDcaLoadingError &&
    !isSmartDcaBalanceUnknown
      ? totalSupplyCents
          .plus(userTotalVaultStakeCents || 0)
          .minus(userPendleVaultStakeCents)
          .plus(userLiquidityHubSupplyBalanceCents)
          .plus(userSmartDcaBalanceCents)
          .minus(totalBorrowCents)
          .toNumber()
      : undefined;

  const startOfDayNetWorthCents =
    getAccountPerformanceHistoryData?.startOfDayNetWorthCents !== undefined
      ? getAccountPerformanceHistoryData?.startOfDayNetWorthCents
      : undefined;

  const oldestNetWorthCents =
    accountPerformanceHistory.length > 0
      ? Number(accountPerformanceHistory[0].netWorthCents)
      : undefined;

  const absolutePerformanceCents =
    oldestNetWorthCents !== undefined && netWorthCents !== undefined
      ? netWorthCents - oldestNetWorthCents
      : undefined;

  const dailyChangeCents =
    startOfDayNetWorthCents !== undefined && netWorthCents !== undefined
      ? netWorthCents - startOfDayNetWorthCents
      : undefined;

  const dailyChangePercentage =
    dailyChangeCents !== undefined && startOfDayNetWorthCents
      ? (dailyChangeCents * 100) / startOfDayNetWorthCents
      : undefined;

  // The arrow already carries the direction, so the percentage is shown unsigned
  const readableDailyChangePercentage = formatPercentageToReadableValue(
    dailyChangePercentage === undefined ? undefined : Math.abs(dailyChangePercentage),
  );

  const graphCells: CellProps[] = [
    {
      label: t('dashboard.overview.todaysChange'),
      value: (
        <div className="flex flex-wrap items-center gap-x-2">
          <HidableUserBalance>
            <DollarValueChange value={dailyChangeCents} />

            {dailyChangeCents !== undefined && dailyChangeCents !== 0 && (
              <div
                className={cn(
                  'flex items-center',
                  dailyChangeCents > 0 ? 'text-success' : 'text-danger',
                )}
              >
                <Icon
                  name="arrowUpFull2"
                  className={cn('w-4 h-4 text-inherit', dailyChangeCents < 0 && 'rotate-180')}
                />

                <span className="text-p3r">{readableDailyChangePercentage}</span>
              </div>
            )}
          </HidableUserBalance>
        </div>
      ),
    },
    {
      label: showGraph
        ? t('dashboard.overview.absolutePerformance')
        : t('dashboard.overview.30DayAbsolutePerformance'),
      value: (
        <HidableUserBalance>
          <DollarValueChange value={absolutePerformanceCents} />
        </HidableUserBalance>
      ),
    },
  ];

  const summaryCells: CellProps[] = [
    {
      label: t('dashboard.overview.summary.cellGroup.netApy'),
      value: formatPercentageToReadableValue(
        isYieldDataAvailable ? userNetApyPercentage : undefined,
      ),
      tooltip: t('dashboard.overview.summary.cellGroup.netApyTooltip'),
      className:
        typeof userNetApyPercentage === 'number' && userNetApyPercentage < 0
          ? 'text-danger'
          : 'text-success',
    },
    {
      label: t('dashboard.overview.summary.cellGroup.dailyEarnings'),
      value: formatCentsToReadableValue({
        value: isYieldDataAvailable ? userDailyEarningsCents : undefined,
      }),
    },
    {
      label: t('dashboard.overview.summary.cellGroup.totalSupply'),
      value: formatCentsToReadableValue({
        value: isAccountDataAvailable ? totalSupplyCents : undefined,
      }),
    },
    {
      label: t('dashboard.overview.summary.cellGroup.totalBorrow'),
      value: formatCentsToReadableValue({
        value: isAccountDataAvailable ? totalBorrowCents : undefined,
      }),
    },
  ];

  if (userTotalVaultStakeCents) {
    summaryCells.push({
      label: t('dashboard.overview.summary.cellGroup.totalVaultStake'),
      value: formatCentsToReadableValue({ value: userTotalVaultStakeCents }),
    });
  }

  const mintedVaiCents = pool?.vai?.userBorrowBalanceCents;
  const hasMintedVai = !!mintedVaiCents?.gt(0);

  const mintedVaiCell: CellProps = {
    label: t('dashboard.overview.summary.cellGroup.mintedVai'),
    value: formatCentsToReadableValue({ value: mintedVaiCents }),
  };

  if (hasMintedVai) {
    summaryCells.push(mintedVaiCell);
  }

  const overviewCells: CellProps[] = [
    ...graphCells,
    ...[...summaryCells.slice(0, 2), ...(hasMintedVai ? [mintedVaiCell] : [])].map(cell => ({
      ...cell,
      value: <HidableUserBalance>{cell.value}</HidableUserBalance>,
    })),
  ];

  const isPerformanceHistoryEmpty =
    !!getAccountPerformanceHistoryData &&
    !getAccountPerformanceHistoryError &&
    accountPerformanceHistory.length === 0;

  const readableNetWorth = formatCentsToReadableValue({
    value: selectedDataPoint ? Number(selectedDataPoint.netWorthCents) : netWorthCents,
  });

  const shouldShowAccountBreakdown =
    !!accountAddress && !userChainSettings.doNotShowUserBalances && showGraph;

  return (
    <div {...otherProps}>
      <div
        className={cn(
          splitLayout && 'grid grid-cols-1 gap-6 lg:items-center',
          splitLayout && !isPerformanceHistoryEmpty && 'lg:grid-cols-2',
        )}
      >
        <div className="min-w-0">
          <div className="mb-3 space-y-3">
            {selectedDataPoint ? (
              <p className="text-sm">
                {t('dashboard.performanceChart.dataPoint.date', {
                  date: new Date(selectedDataPoint.blockTimestampMs),
                })}
              </p>
            ) : (
              <div className="flex items-center gap-x-2">
                <p className="text-sm text-secondary">{t('dashboard.overview.netWorth.label')}</p>

                <InfoIcon
                  className="inline-flex"
                  tooltip={
                    isVaiFeatureEnabled
                      ? t('dashboard.overview.netWorth.tooltipWithVai')
                      : t('dashboard.overview.netWorth.tooltip')
                  }
                />
              </div>
            )}

            <div className="flex items-center gap-x-3">
              <p className="text-3xl">
                <HidableUserBalance>{readableNetWorth}</HidableUserBalance>
              </p>

              {accountAddress && (
                <button
                  type="button"
                  onClick={toggleShowUserBalances}
                  className="cursor-pointer p-1"
                >
                  <Icon
                    name={userChainSettings.doNotShowUserBalances ? 'closedEye' : 'eye'}
                    className="size-5"
                  />
                </button>
              )}
            </div>
          </div>

          {splitLayout ? (
            <div
              className={cn(
                'grid grid-cols-2 gap-x-5 gap-y-3 sm:gap-x-10 sm:gap-y-6',
                isPerformanceHistoryEmpty &&
                  !hasMintedVai &&
                  'sm:grid-cols-[repeat(4,max-content)]',
                isPerformanceHistoryEmpty && hasMintedVai && 'sm:grid-cols-[repeat(5,max-content)]',
                !isPerformanceHistoryEmpty &&
                  !hasMintedVai &&
                  'lg:grid-cols-[repeat(2,max-content)]',
                !isPerformanceHistoryEmpty &&
                  hasMintedVai &&
                  'lg:grid-cols-[repeat(3,max-content)]',
              )}
            >
              {overviewCells.map((cell, index) => (
                <Cell
                  {...cell}
                  key={cell.label}
                  className={cn(
                    'relative min-w-0 before:absolute before:top-1/2 before:-left-2.5 before:h-10 before:w-px before:-translate-y-1/2 before:bg-border-subtle sm:before:-left-5',
                    index % 2 === 0 && 'before:hidden',
                    isPerformanceHistoryEmpty && index >= 2 && 'sm:before:block',
                    !isPerformanceHistoryEmpty && hasMintedVai && index === 2 && 'lg:col-start-1',
                    !isPerformanceHistoryEmpty && hasMintedVai && index === 4 && 'lg:before:block',
                    cell.className,
                  )}
                />
              ))}
            </div>
          ) : (
            <button
              className={cn(
                'flex items-center w-full min-h-15 text-left justify-between gap-x-3',
                shouldShowAccountBreakdown && 'cursor-pointer',
              )}
              type="button"
              disabled={!accountAddress}
              onClick={toggleAccordion}
            >
              <CellGroup cells={graphCells} focusable={false} className="flex-wrap gap-y-3" />

              {shouldShowAccountBreakdown && (
                <div
                  className="flex items-center gap-x-3"
                  data-testid={testIds.performanceChartPreview}
                >
                  {!isAccordionOpen && (
                    <PerformanceChart
                      accountPerformanceHistory={accountPerformanceHistory}
                      className="hidden md:block w-49 h-15"
                      displayAxes={false}
                      displayToolTip={false}
                      areaChartMargin={{
                        top: 0,
                      }}
                    />
                  )}

                  <Icon
                    name="chevronDown"
                    className={cn('size-3 text-primary', isAccordionOpen && 'rotate-180')}
                  />
                </div>
              )}
            </button>
          )}
        </div>

        {splitLayout && showGraph && !isPerformanceHistoryEmpty && (
          <div className="min-w-0 space-y-3">
            <ButtonGroup
              buttonLabels={periodOptions.map(p => p.label)}
              className="ml-auto"
              buttonSize="sm"
              activeButtonIndex={periodOptions.findIndex(p => p.value === selectedPeriod)}
              onButtonClick={index => setSelectedPeriod(periodOptions[index].value)}
            />

            {shouldShowAccountBreakdown ? (
              <PerformanceChart
                displayAxes
                variant="line"
                onSelectedDataPointChange={setSelectedDataPoint}
                accountPerformanceHistory={accountPerformanceHistory}
                onRefetch={refetchAccountPerformanceHistoryData}
                error={getAccountPerformanceHistoryError ?? undefined}
                isLoading={isGetAccountPerformanceHistoryLoading}
              />
            ) : (
              <div className="flex h-43 items-center justify-center text-sm text-secondary">
                {accountAddress
                  ? t('dashboard.performanceChart.balancesHidden')
                  : t('dashboard.performanceChart.connectWallet')}
              </div>
            )}
          </div>
        )}
      </div>

      {shouldShowAccountBreakdown && !splitLayout && (
        <AccordionAnimatedContent isOpen={isAccordionOpen} className="pt-6">
          <div className="space-y-6 mb-8">
            <div className="flex flex-col">
              <ButtonGroup
                buttonLabels={periodOptions.map(p => p.label)}
                className="gap-x-1 inline-flex ml-auto w-fit sm:w-auto"
                buttonClassName="h-8 font-normal px-3"
                activeButtonIndex={periodOptions.findIndex(p => p.value === selectedPeriod)}
                onButtonClick={index => setSelectedPeriod(periodOptions[index].value)}
              />

              <PerformanceChart
                displayAxes
                onSelectedDataPointChange={setSelectedDataPoint}
                accountPerformanceHistory={accountPerformanceHistory}
                onRefetch={refetchAccountPerformanceHistoryData}
                error={getAccountPerformanceHistoryError ?? undefined}
                isLoading={isGetAccountPerformanceHistoryLoading}
                className="shrink-0"
              />
            </div>

            <div className="space-y-3">
              <p className="text-lg">{t('dashboard.overview.summary.title')}</p>

              <GridCellGroup cells={summaryCells} />
            </div>
          </div>

          <Delimiter />
        </AccordionAnimatedContent>
      )}
    </div>
  );
};
