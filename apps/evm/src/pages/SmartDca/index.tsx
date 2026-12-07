import { chains } from '@venusprotocol/chains';
import { Spinner } from '@venusprotocol/ui';
import BigNumber from 'bignumber.js';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';

import { useGetSmartDcaPairs, useGetSmartDcaPlans } from 'clients/api';
import { ErrorState } from 'components';
import { ManageDcaPlanModal } from 'containers/ManageDcaPlanModal';
import { NewDcaPlanModal, type NewDcaPlanModalValues } from 'containers/NewDcaPlanModal';
import { SwitchChainNotice } from 'containers/SwitchChainNotice';
import { useTranslation } from 'libs/translations';
import { useAccountAddress, useAuthModal, useChainId } from 'libs/wallet';
import type { SmartDcaPair } from 'types';
import {
  type SmartDcaAssetGroup,
  type SmartDcaPairGroup,
  groupSmartDcaPairsByAsset,
  groupSmartDcaPlansByAsset,
} from 'utilities';

import { HowItWorks } from './HowItWorks';
import { PageHero } from './PageHero';
import { PlanPreview } from './PlanPreview';
import { getAssetKey } from './PlansTable/getAssetKey';
import { StartPlanSection } from './StartPlanSection';
import { YourPlans } from './YourPlans';

const HIGHLIGHT_DURATION_MS = 1600;
const GROUP_EXPAND_DURATION_MS = 300;

const SmartDca: React.FC = () => {
  const { t } = useTranslation();
  const { accountAddress } = useAccountAddress();
  const { chainId } = useChainId();
  const { openAuthModal } = useAuthModal();
  const pairsQuery = useGetSmartDcaPairs();
  const plansQuery = useGetSmartDcaPlans({ accountAddress });
  const [newPlanValues, setNewPlanValues] = useState<NewDcaPlanModalValues>();
  const [managePlanId, setManagePlanId] = useState<string>();
  const managedAccountRef = useRef(accountAddress);
  const [openAssetKeys, setOpenAssetKeys] = useState<string[]>();
  const [highlightedAssetKey, setHighlightedAssetKey] = useState<string>();
  const highlightTimeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const scrollTimeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [searchParams] = useSearchParams();
  const linkedAssetKey = searchParams.get('asset')?.toLowerCase();

  const pairs = pairsQuery.data?.pairs ?? [];
  const config = pairsQuery.data?.config;
  const plans = plansQuery.data?.plans ?? [];
  const groups = groupSmartDcaPlansByAsset(plans);
  const hasPlans = plans.length > 0;
  const isPaused = !!config?.isPaused;
  const firstAssetKey = groups[0] && getAssetKey(groups[0]);
  const currentOpenAssetKeys = openAssetKeys ?? (firstAssetKey ? [firstAssetKey] : []);

  const showAsset = useCallback((assetKey: string) => {
    setOpenAssetKeys(keys => [...new Set([...(keys ?? []), assetKey])]);
    setHighlightedAssetKey(assetKey);
    clearTimeout(highlightTimeoutRef.current);
    highlightTimeoutRef.current = setTimeout(
      () => setHighlightedAssetKey(undefined),
      HIGHLIGHT_DURATION_MS,
    );

    clearTimeout(scrollTimeoutRef.current);
    scrollTimeoutRef.current = setTimeout(() => {
      const footer = [
        ...document.querySelectorAll<HTMLElement>(`[data-smart-dca-asset="${assetKey}"]`),
      ].find(element => element.offsetParent !== null);
      const target = footer?.closest('tr')?.previousElementSibling ?? footer?.parentElement;

      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, GROUP_EXPAND_DURATION_MS);
  }, []);

  const hasPlansData = !!plansQuery.data;
  const isPlansLoading = !!accountAddress && plansQuery.isLoading;
  const isPlansError = !!plansQuery.error && !hasPlansData;

  useEffect(
    () => () => {
      clearTimeout(highlightTimeoutRef.current);
      clearTimeout(scrollTimeoutRef.current);
    },
    [],
  );

  useEffect(() => {
    if (managedAccountRef.current !== accountAddress) {
      managedAccountRef.current = accountAddress;
      setManagePlanId(undefined);
    }
  }, [accountAddress]);

  useEffect(() => {
    if (firstAssetKey) {
      setOpenAssetKeys(keys => keys ?? [firstAssetKey]);
    }
  }, [firstAssetKey]);

  useEffect(() => {
    if (linkedAssetKey && hasPlansData) {
      showAsset(linkedAssetKey);
    }
  }, [linkedAssetKey, hasPlansData, showAsset]);

  if (pairsQuery.isLoading) {
    return <Spinner />;
  }

  if (pairsQuery.error || !config) {
    return (
      <ErrorState
        className="max-w-none"
        button={{ label: t('errorState.buttonLabel'), onClick: () => pairsQuery.refetch() }}
      />
    );
  }

  const handleToggle = (assetKey: string) =>
    setOpenAssetKeys(keys => {
      const currentKeys = keys ?? [];

      return currentKeys.includes(assetKey)
        ? currentKeys.filter(key => key !== assetKey)
        : [...currentKeys, assetKey];
    });

  const handleShowPlans = (group: SmartDcaPairGroup) =>
    showAsset(group.assetToken.address.toLowerCase());

  const handleStartPlan = (assetAddress: string, selectedPair?: SmartDcaPair) => {
    const pair =
      selectedPair ??
      pairs.find(item => item.assetToken.address === assetAddress && !item.isPaused);

    if (!accountAddress) {
      openAuthModal({});
      return;
    }

    if (pair) {
      setNewPlanValues({ pairId: pair.pairId });
    }
  };

  const getActivePlanCount = (group: SmartDcaPairGroup) =>
    plans.filter(
      plan =>
        plan.status === 'active' &&
        plan.pair.assetToken.address.toLowerCase() === group.assetToken.address.toLowerCase(),
    ).length;

  const stableApys = groupSmartDcaPairsByAsset(pairs).flatMap(
    group => group.maxStableApyPercentage ?? [],
  );
  const maxStableApyPercentage = stableApys.length > 0 ? BigNumber.max(...stableApys) : undefined;

  return (
    <div className="space-y-5 sm:space-y-12">
      <PageHero />

      <SwitchChainNotice
        title={t('smartDca.switchChain.description', { chainName: chains[chainId].name })}
      />

      {isPlansLoading && <Spinner />}

      {isPlansError && (
        <ErrorState
          className="max-w-none"
          button={{ label: t('errorState.buttonLabel'), onClick: () => plansQuery.refetch() }}
        />
      )}

      {!isPlansLoading && hasPlans && plansQuery.data && (
        <YourPlans
          summary={plansQuery.data.summary}
          groups={groups}
          pairs={pairs}
          isPaused={isPaused}
          openAssetKeys={currentOpenAssetKeys}
          highlightedAssetKey={highlightedAssetKey}
          onToggle={handleToggle}
          onAddPlan={(group: SmartDcaAssetGroup) => handleStartPlan(group.assetToken.address)}
          onManage={setManagePlanId}
          onNewPlan={() => pairs[0] && handleStartPlan(pairs[0].assetToken.address)}
        />
      )}

      {!isPlansLoading && !isPlansError && !hasPlans && (
        <>
          <PlanPreview pairs={pairs} config={config} onStart={setNewPlanValues} />
          <HowItWorks
            buyDate={pairs[0]?.nextBuyDate}
            maxStableApyPercentage={maxStableApyPercentage}
          />
        </>
      )}

      <StartPlanSection
        pairs={pairs}
        isPaused={isPaused}
        getActivePlanCount={getActivePlanCount}
        onShowPlans={handleShowPlans}
        onStartPlan={(group, pair) => handleStartPlan(group.assetToken.address, pair)}
      />

      {!!newPlanValues && (
        <NewDcaPlanModal
          isOpen
          pairs={pairs}
          config={config}
          initialValues={newPlanValues}
          handleClose={() => setNewPlanValues(undefined)}
        />
      )}

      {!!managePlanId && (
        <ManageDcaPlanModal
          isOpen
          planId={managePlanId}
          config={config}
          handleClose={() => setManagePlanId(undefined)}
        />
      )}
    </div>
  );
};

export default SmartDca;
