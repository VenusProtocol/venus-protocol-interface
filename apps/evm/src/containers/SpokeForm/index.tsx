import { useState } from 'react';

import { NoticeWarning, Tabs } from 'components';
import { SUB_TAB_PARAM_KEY, TAB_PARAM_KEY, type Tab, type TabNavType } from 'hooks/useTabs';
import { useTranslation } from 'libs/translations';
import { useSearchParams } from 'react-router';
import type { SpokeAsset, SpokePool } from 'types';
import { BorrowForm } from './BorrowForm';
import { RepayForm } from './RepayForm';
import { SupplyForm } from './SupplyForm';
import { WithdrawForm } from './WithdrawForm';

export type SpokeFormTabId = 'collateral' | 'loan';

export interface SpokeFormProps {
  spokePool: SpokePool;
  // Absent when the pool has no loan asset
  asset?: SpokeAsset;
  initialActiveTabId?: SpokeFormTabId;
  initialCollateralTabId?: 'supply' | 'withdraw';
  initialLoanTabId?: 'borrow' | 'repay';
  preselectedCollateral?: SpokeAsset;
  // Collateral side only, without tabs, as the PRD modal
  collateralOnly?: boolean;
  onSubmitSuccess?: () => void;
  navType?: TabNavType;
}

export const SpokeForm: React.FC<SpokeFormProps> = ({
  spokePool,
  asset,
  initialActiveTabId = 'loan',
  initialCollateralTabId = 'supply',
  initialLoanTabId = 'borrow',
  preselectedCollateral,
  collateralOnly = false,
  onSubmitSuccess,
  navType = 'state',
}) => {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [stateActiveTabId, setStateActiveTabId] = useState<SpokeFormTabId>(initialActiveTabId);
  const [stateCollateralTabId, setStateCollateralTabId] = useState<string>(initialCollateralTabId);

  const poolCollaterals = spokePool.assets.filter(({ isBorrowable }) => !isBorrowable);
  const collaterals = poolCollaterals.filter(({ isRestricted }) => !isRestricted);
  const initialCollateral =
    (preselectedCollateral?.isRestricted ? undefined : preselectedCollateral) ?? collaterals[0];

  const restrictedNotice = <NoticeWarning description={t('assetAccessor.assetNotAvailable')} />;

  const tabParamValue = searchParams.get(TAB_PARAM_KEY);
  const subTabParamValue =
    navType === 'searchParam' ? searchParams.get(SUB_TAB_PARAM_KEY) ?? undefined : undefined;

  const searchParamCollateralTabId =
    subTabParamValue === 'supply' || subTabParamValue === 'withdraw'
      ? subTabParamValue
      : initialCollateralTabId;
  const collateralTabId =
    navType === 'searchParam' ? searchParamCollateralTabId : stateCollateralTabId;

  const loanTabId =
    subTabParamValue === 'borrow' || subTabParamValue === 'repay'
      ? subTabParamValue
      : initialLoanTabId;
  const activeTabId =
    navType === 'searchParam' && (tabParamValue === 'collateral' || tabParamValue === 'loan')
      ? tabParamValue
      : stateActiveTabId;

  // Owned here so the guided supply link can switch it
  const setActiveTabId = (newTabId: SpokeFormTabId) => {
    setStateActiveTabId(newTabId);

    if (navType === 'searchParam') {
      setSearchParams(
        currentSearchParams => {
          const newSearchParams = new URLSearchParams(currentSearchParams);
          newSearchParams.set(TAB_PARAM_KEY, newTabId);

          return newSearchParams;
        },
        { replace: true },
      );
    }
  };

  // Kept in the URL on the market page, so selecting a collateral there can reset it
  const setCollateralTabId = (newTabId: string) => {
    setStateCollateralTabId(newTabId);

    if (navType === 'searchParam') {
      setSearchParams(
        currentSearchParams => {
          const newSearchParams = new URLSearchParams(currentSearchParams);
          newSearchParams.set(SUB_TAB_PARAM_KEY, newTabId);

          return newSearchParams;
        },
        { replace: true },
      );
    }
  };

  const shouldGuideToBorrow = !!asset && !collateralOnly;

  const restrictedCollateralTabs: Tab[] =
    poolCollaterals.length > 0
      ? [
          { id: 'supply', title: t('spokeForm.supply.tabTitle'), content: restrictedNotice },
          { id: 'withdraw', title: t('spokeForm.withdraw.tabTitle'), content: restrictedNotice },
        ]
      : [];

  const collateralTabs: Tab[] = initialCollateral
    ? [
        {
          id: 'supply',
          title: t('spokeForm.supply.tabTitle'),
          content: (
            <SupplyForm
              spokePool={spokePool}
              collaterals={collaterals}
              initialCollateral={initialCollateral}
              onSubmitSuccess={shouldGuideToBorrow ? undefined : onSubmitSuccess}
              onSupplyConfirmed={shouldGuideToBorrow ? () => setActiveTabId('loan') : undefined}
            />
          ),
        },
        {
          id: 'withdraw',
          title: t('spokeForm.withdraw.tabTitle'),
          content: (
            <WithdrawForm
              spokePool={spokePool}
              collaterals={collaterals}
              initialCollateral={initialCollateral}
              onSubmitSuccess={onSubmitSuccess}
            />
          ),
        },
      ]
    : restrictedCollateralTabs;

  const restrictedLoanTabs: Tab[] = asset
    ? [
        { id: 'borrow', title: t('spokeForm.borrow.tabTitle'), content: restrictedNotice },
        { id: 'repay', title: t('spokeForm.repay.tabTitle'), content: restrictedNotice },
      ]
    : [];

  const loanTabs: Tab[] =
    asset && !asset.isRestricted
      ? [
          {
            id: 'borrow',
            title: t('spokeForm.borrow.tabTitle'),
            content: (
              <BorrowForm
                spokePool={spokePool}
                asset={asset}
                onSupplyCollateralClick={() => setActiveTabId('collateral')}
                onSubmitSuccess={onSubmitSuccess}
              />
            ),
          },
          {
            id: 'repay',
            title: t('spokeForm.repay.tabTitle'),
            content: (
              <RepayForm spokePool={spokePool} asset={asset} onSubmitSuccess={onSubmitSuccess} />
            ),
          },
        ]
      : restrictedLoanTabs;

  const collateralTabsDom = (
    <Tabs
      // Remount on new preselection so the forms pick it up
      key={initialCollateral?.vToken.address}
      tabs={collateralTabs}
      activeTabId={collateralTabId}
      onTabChange={newIndex => setCollateralTabId(collateralTabs[newIndex].id)}
      variant="primary"
    />
  );

  const loanTabsDom = <Tabs tabs={loanTabs} initialActiveTabId={loanTabId} variant="primary" />;

  // A pool missing one side shows only the other
  if (collateralTabs.length === 0) {
    return loanTabsDom;
  }

  if (collateralOnly || loanTabs.length === 0) {
    return collateralTabsDom;
  }

  const tabs: Array<Tab & { id: SpokeFormTabId }> = [
    {
      id: 'collateral',
      title: t('spokeForm.collateralTabTitle'),
      content: collateralTabsDom,
    },
    {
      id: 'loan',
      title: t('spokeForm.loanTabTitle'),
      content: loanTabsDom,
    },
  ];

  return (
    <Tabs
      tabs={tabs}
      activeTabId={activeTabId}
      onTabChange={newIndex => setActiveTabId(tabs[newIndex].id)}
      navType={navType}
      variant="secondary"
    />
  );
};
