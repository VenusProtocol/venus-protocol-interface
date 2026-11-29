import { Button, TertiaryButton } from '@venusprotocol/ui';
import { useState } from 'react';

import { useCancelSmartDcaPlan, useClaimSmartDcaPlan, useWithdrawSmartDcaPlan } from 'clients/api';
import { PausedNotice } from 'containers/SmartDca/PausedNotice';
import { useTranslation } from 'libs/translations';
import type { SmartDcaPlan } from 'types';
import { formatSmartDcaDate, formatSmartDcaTokens, getSmartDcaPlanActions } from 'utilities';

import { LockedButton } from '../LockedButton';
import { TopUpPanel } from '../TopUpPanel';

export interface ManageFooterProps {
  plan: SmartDcaPlan;
  isPaused: boolean;
  onClose: () => void;
}

type Step = 'main' | 'topUp' | 'withdraw' | 'cancel' | 'closed';
type Destination = 'wallet' | 'core';

export const ManageFooter: React.FC<ManageFooterProps> = ({ plan, isPaused, onClose }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState<Step>('main');
  const [closedText, setClosedText] = useState('');
  const [pendingDestination, setPendingDestination] = useState<Destination>();
  const withdrawMutation = useWithdrawSmartDcaPlan();
  const cancelMutation = useCancelSmartDcaPlan();
  const claimMutation = useClaimSmartDcaPlan();
  const { pair } = plan;
  const actions = getSmartDcaPlanActions({ plan, isPaused });
  const isMatured = plan.status === 'matured';

  const holdingText = formatSmartDcaTokens({
    value: plan.holdingTokens,
    token: pair.assetToken,
  });
  const waitingText = formatSmartDcaTokens({
    value: plan.waitingTokens,
    token: pair.stableToken,
    isStable: true,
  });
  const cancelText = plan.holdingTokens.isGreaterThan(0)
    ? `${holdingText} + ${waitingText}`
    : waitingText;
  const lockedTooltip =
    actions.isInThisBuy && plan.nextBuyDate
      ? t('smartDca.manage.lockedTooltip', {
          date: formatSmartDcaDate(plan.nextBuyDate, 'shortDate'),
        })
      : undefined;

  const handleWithdraw = async (destination: Destination) => {
    setPendingDestination(destination);
    await withdrawMutation.mutateAsync({
      planId: plan.planId,
      destination,
      amountTokens: plan.holdingTokens,
    });
    setPendingDestination(undefined);
    setStep('main');
  };

  const handleClaim = async (destination: Destination) => {
    setPendingDestination(destination);
    await claimMutation.mutateAsync({
      planId: plan.planId,
      destination,
      amountTokens: plan.holdingTokens,
    });
    setClosedText(
      destination === 'core'
        ? t('smartDca.manage.claimedToCore', { amount: holdingText })
        : t('smartDca.manage.claimedToWallet', { amount: holdingText }),
    );
    setStep('closed');
  };

  const handleCancel = async () => {
    await cancelMutation.mutateAsync({ planId: plan.planId, amountTokens: plan.waitingTokens });
    setClosedText(t('smartDca.manage.cancelled'));
    setStep('closed');
  };

  const note = (label: string, value: string) => (
    <p className="shrink-0 whitespace-nowrap text-sm text-secondary">
      {label} <span className="font-semibold text-primary">{value}</span>
    </p>
  );

  const buttonRow =
    'flex flex-col-reverse gap-3 sm:flex-row sm:flex-nowrap sm:items-center sm:justify-end';
  let content: React.ReactNode;

  if (step === 'topUp') {
    content = (
      <TopUpPanel
        plan={plan}
        isPaused={isPaused}
        onBack={() => setStep('main')}
        onDone={() => setStep('main')}
      />
    );
  } else if (step === 'closed') {
    content = (
      <>
        <p className="text-sm text-secondary">{closedText}</p>
        <Button className="min-w-34 px-6" onClick={onClose}>
          {t('smartDca.manage.backToPlans')}
        </Button>
      </>
    );
  } else if (step === 'cancel') {
    content = (
      <>
        <p className="max-w-90 text-sm text-secondary">
          {t('smartDca.manage.cancelConfirm')}{' '}
          <span className="font-semibold text-primary">{cancelText}</span>?
        </p>
        <div className={buttonRow}>
          <TertiaryButton
            className="min-w-34 px-6"
            disabled={cancelMutation.isPending}
            onClick={() => setStep('main')}
          >
            {t('smartDca.manage.keepPlan')}
          </TertiaryButton>
          <Button
            className="min-w-34 px-6 border-transparent bg-danger bg-none text-on-color shadow-none"
            loading={cancelMutation.isPending}
            onClick={handleCancel}
          >
            {cancelMutation.isPending
              ? t('smartDca.manage.cancelling')
              : t('smartDca.manage.cancelPlan')}
          </Button>
        </div>
      </>
    );
  } else if (step === 'withdraw') {
    content = (
      <>
        {note(t('smartDca.manage.withdraw'), holdingText)}
        <div className={buttonRow}>
          <TertiaryButton
            className="min-w-34 px-6"
            disabled={withdrawMutation.isPending}
            onClick={() => setStep('main')}
          >
            {t('smartDca.manage.back')}
          </TertiaryButton>
          <TertiaryButton
            className="min-w-34 px-6"
            loading={pendingDestination === 'wallet'}
            disabled={withdrawMutation.isPending}
            onClick={() => handleWithdraw('wallet')}
          >
            {pendingDestination === 'wallet'
              ? t('smartDca.manage.withdrawing')
              : t('smartDca.manage.toWallet')}
          </TertiaryButton>
          <Button
            className="min-w-34 px-6"
            loading={pendingDestination === 'core'}
            disabled={withdrawMutation.isPending}
            onClick={() => handleWithdraw('core')}
          >
            {pendingDestination === 'core'
              ? t('smartDca.manage.supplying')
              : t('smartDca.manage.toCore')}
          </Button>
        </div>
      </>
    );
  } else if (isMatured) {
    content = (
      <>
        {note(t('smartDca.manage.claimable'), holdingText)}
        <div className={buttonRow}>
          {isPaused && <PausedNotice />}
          <TertiaryButton
            className="min-w-34 px-6"
            loading={pendingDestination === 'wallet'}
            disabled={!actions.canClaim || claimMutation.isPending}
            onClick={() => handleClaim('wallet')}
          >
            {t('smartDca.manage.claimToWallet')}
          </TertiaryButton>
          <Button
            className="min-w-34 px-6"
            loading={pendingDestination === 'core'}
            disabled={!actions.canClaim || claimMutation.isPending}
            onClick={() => handleClaim('core')}
          >
            {t('smartDca.manage.claimToCore')}
          </Button>
        </div>
      </>
    );
  } else {
    content = (
      <>
        {actions.canWithdraw ? note(t('smartDca.manage.withdrawable'), holdingText) : <span />}
        <div className={buttonRow}>
          {isPaused && <PausedNotice />}
          <LockedButton
            disabled={!actions.canCancel}
            lockedTooltip={lockedTooltip}
            onClick={() => setStep('cancel')}
          >
            {t('smartDca.manage.cancelPlan')}
          </LockedButton>
          <LockedButton
            disabled={!actions.canTopUp}
            lockedTooltip={lockedTooltip}
            onClick={() => setStep('topUp')}
          >
            {t('smartDca.manage.topUp')}
          </LockedButton>
          <Button
            className="min-w-34 px-6"
            disabled={!actions.canWithdraw}
            onClick={() => setStep('withdraw')}
          >
            {t('smartDca.manage.withdraw')}
          </Button>
        </div>
      </>
    );
  }

  return (
    <div className="flex min-h-20 flex-col gap-4 border-t border-subtle px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
      {content}
    </div>
  );
};
