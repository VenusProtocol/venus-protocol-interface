import { Button, TertiaryButton } from '@venusprotocol/ui';
import { useState } from 'react';

import { type WithdrawSmartDcaPlanInput, useWithdrawSmartDcaPlan } from 'clients/api';
import { handleSmartDcaError } from 'containers/SmartDca/handleSmartDcaError';
import { useIsWrongChain } from 'containers/SmartDca/useIsWrongChain';
import { useAnalytics } from 'libs/analytics';
import { isUserRejectedTxError } from 'libs/errors';
import { useTranslation } from 'libs/translations';
import type { SmartDcaPlan } from 'types';
import {
  formatSmartDcaTokens,
  getSmartDcaPlanActions,
  getSmartDcaPlanAnalyticContext,
  getSmartDcaUsdAmount,
} from 'utilities';

import { FooterNote } from '../FooterNote';

export interface WithdrawStepProps {
  plan: SmartDcaPlan;
  isPaused: boolean;
  onBack: () => void;
}

export const WithdrawStep: React.FC<WithdrawStepProps> = ({ plan, isPaused, onBack }) => {
  const { t } = useTranslation();
  const isWrongChain = useIsWrongChain();
  const [destination, setDestination] = useState<WithdrawSmartDcaPlanInput['destination']>();
  const { captureAnalyticEvent } = useAnalytics();
  const planContext = getSmartDcaPlanAnalyticContext({ plan, isPaused });
  const { mutate: withdraw, isPending } = useWithdrawSmartDcaPlan({
    onError: (error, variables) => {
      if (variables.analyticProps && isUserRejectedTxError({ error })) {
        const { tokenAmountTokens: _tokenAmountTokens, ...rejectedProps } = variables.analyticProps;
        captureAnalyticEvent('dca_withdraw_rejected', rejectedProps);
      }

      handleSmartDcaError({
        error,
        action: 'withdraw',
        pair: plan.pair,
        onBlocked: blockReason =>
          captureAnalyticEvent('dca_action_blocked', {
            ...planContext,
            blockedAction: 'withdraw',
            blockReason,
          }),
      });
    },
  });
  const { canWithdraw } = getSmartDcaPlanActions({ plan, isPaused: isPaused || isWrongChain });

  const handleWithdraw = (newDestination: WithdrawSmartDcaPlanInput['destination']) => {
    const withdrawAnalyticProps = {
      ...planContext,
      receiveTo: newDestination === 'core' ? ('core_pool' as const) : ('wallet' as const),
      usdAmount: getSmartDcaUsdAmount(plan.holdingCents),
    };

    setDestination(newDestination);
    captureAnalyticEvent('dca_withdraw_initiated', withdrawAnalyticProps);
    withdraw(
      {
        planId: plan.planId,
        destination: newDestination,
        analyticProps: {
          ...withdrawAnalyticProps,
          tokenAmountTokens: plan.holdingTokens.toNumber(),
        },
      },
      { onSuccess: onBack, onSettled: () => setDestination(undefined) },
    );
  };

  return (
    <>
      <FooterNote
        label={t('smartDca.manage.withdraw')}
        value={formatSmartDcaTokens({ value: plan.holdingTokens, token: plan.pair.assetToken })}
      />

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:flex-nowrap sm:items-center sm:justify-end">
        <TertiaryButton className="min-w-34 px-6" disabled={isPending} onClick={onBack}>
          {t('smartDca.manage.back')}
        </TertiaryButton>

        <TertiaryButton
          className="min-w-34 px-6"
          loading={destination === 'wallet'}
          disabled={!canWithdraw || isPending}
          onClick={() => handleWithdraw('wallet')}
        >
          {destination === 'wallet'
            ? t('smartDca.manage.withdrawing')
            : t('smartDca.manage.toWallet')}
        </TertiaryButton>

        <Button
          className="min-w-34 px-6"
          loading={destination === 'core'}
          disabled={!canWithdraw || isPending}
          onClick={() => handleWithdraw('core')}
        >
          {destination === 'core' ? t('smartDca.manage.supplying') : t('smartDca.manage.toCore')}
        </Button>
      </div>
    </>
  );
};
