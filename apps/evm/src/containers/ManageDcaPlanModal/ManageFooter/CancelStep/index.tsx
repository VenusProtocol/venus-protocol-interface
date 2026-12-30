import { Button, TertiaryButton } from '@venusprotocol/ui';

import { useCancelSmartDcaPlan } from 'clients/api';
import { handleSmartDcaError } from 'containers/SmartDca/handleSmartDcaError';
import { useIsWrongChain } from 'containers/SmartDca/useIsWrongChain';
import { useAnalytics } from 'libs/analytics';
import { isUserRejectedTxError } from 'libs/errors';
import { useTranslation } from 'libs/translations';
import type { SmartDcaPlan } from 'types';
import {
  formatSmartDcaTokens,
  getSmartDcaCancelUsdAmounts,
  getSmartDcaPlanActions,
  getSmartDcaPlanAnalyticContext,
} from 'utilities';

export interface CancelStepProps {
  plan: SmartDcaPlan;
  isPaused: boolean;
  onBack: () => void;
  onCancelled: () => void;
}

export const CancelStep: React.FC<CancelStepProps> = ({ plan, isPaused, onBack, onCancelled }) => {
  const { t } = useTranslation();
  const isWrongChain = useIsWrongChain();
  const { captureAnalyticEvent } = useAnalytics();
  const planContext = getSmartDcaPlanAnalyticContext({ plan, isPaused });
  const { mutate: cancelPlan, isPending } = useCancelSmartDcaPlan({
    onError: (error, variables) => {
      if (variables.analyticProps && isUserRejectedTxError({ error })) {
        captureAnalyticEvent('dca_cancel_rejected', variables.analyticProps);
      }

      handleSmartDcaError({
        error,
        action: 'withdraw',
        pair: plan.pair,
        onBlocked: blockReason =>
          captureAnalyticEvent('dca_action_blocked', {
            ...planContext,
            blockedAction: 'cancel',
            blockReason,
          }),
      });
    },
  });
  const { canCancel } = getSmartDcaPlanActions({ plan, isPaused: isPaused || isWrongChain });
  const waitingText = formatSmartDcaTokens({
    value: plan.waitingTokens,
    token: plan.pair.stableToken,
    isStable: true,
  });
  const refundText = plan.holdingTokens.isGreaterThan(0)
    ? `${formatSmartDcaTokens({
        value: plan.holdingTokens,
        token: plan.pair.assetToken,
      })} + ${waitingText}`
    : waitingText;

  const handleCancel = () => {
    const cancelAnalyticProps = { ...planContext, ...getSmartDcaCancelUsdAmounts(plan) };

    captureAnalyticEvent('dca_cancel_initiated', cancelAnalyticProps);
    cancelPlan(
      { planId: plan.planId, analyticProps: cancelAnalyticProps },
      { onSuccess: onCancelled },
    );
  };

  return (
    <>
      <p className="max-w-90 text-sm text-secondary">
        {t('smartDca.manage.cancelConfirm')}{' '}
        <span className="font-semibold text-primary">{refundText}</span>?
      </p>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:flex-nowrap sm:items-center sm:justify-end">
        <TertiaryButton className="min-w-34 px-6" disabled={isPending} onClick={onBack}>
          {t('smartDca.manage.keepPlan')}
        </TertiaryButton>

        <Button
          className="min-w-34 border-transparent bg-danger bg-none px-6 text-on-color shadow-none"
          loading={isPending}
          disabled={!canCancel}
          onClick={handleCancel}
        >
          {isPending ? t('smartDca.manage.cancelling') : t('smartDca.manage.cancelPlan')}
        </Button>
      </div>
    </>
  );
};
