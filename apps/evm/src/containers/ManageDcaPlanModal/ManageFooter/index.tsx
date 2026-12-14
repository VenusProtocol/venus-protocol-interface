import { useState } from 'react';

import { useAnalytics } from 'libs/analytics';
import { useTranslation } from 'libs/translations';
import type { SmartDcaPlan } from 'types';
import {
  getSmartDcaCancelUsdAmounts,
  getSmartDcaPlanAnalyticContext,
  getSmartDcaUsdAmount,
} from 'utilities';

import { TopUpPanel } from '../TopUpPanel';
import { CancelStep } from './CancelStep';
import { ClosedStep } from './ClosedStep';
import { MainStep } from './MainStep';
import { MaturedStep } from './MaturedStep';
import { WithdrawStep } from './WithdrawStep';

export interface ManageFooterProps {
  plan: SmartDcaPlan;
  isPaused: boolean;
  onClose: () => void;
}

type Step = 'main' | 'topUp' | 'withdraw' | 'cancel' | 'closed';

export const ManageFooter: React.FC<ManageFooterProps> = ({ plan, isPaused, onClose }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState<Step>('main');
  const [closedText, setClosedText] = useState('');
  const { captureAnalyticEvent } = useAnalytics();
  const planContext = getSmartDcaPlanAnalyticContext({ plan, isPaused });
  const goToMain = () => setStep('main');

  const openTopUp = () => {
    captureAnalyticEvent('dca_top_up_opened', planContext);
    setStep('topUp');
  };

  const openWithdraw = () => {
    captureAnalyticEvent('dca_withdraw_opened', {
      ...planContext,
      usdAmount: getSmartDcaUsdAmount(plan.holdingCents),
    });
    setStep('withdraw');
  };

  const openCancel = () => {
    captureAnalyticEvent('dca_cancel_opened', {
      ...planContext,
      ...getSmartDcaCancelUsdAmounts(plan),
    });
    setStep('cancel');
  };

  const keepPlan = () => {
    captureAnalyticEvent('dca_cancel_kept', planContext);
    goToMain();
  };

  const close = (text: string) => {
    setClosedText(text);
    setStep('closed');
  };

  const steps: Record<Step, React.ReactNode> = {
    main:
      plan.status === 'matured' ? (
        <MaturedStep plan={plan} isPaused={isPaused} onClaimed={close} />
      ) : (
        <MainStep
          plan={plan}
          isPaused={isPaused}
          onCancel={openCancel}
          onTopUp={openTopUp}
          onWithdraw={openWithdraw}
        />
      ),
    topUp: <TopUpPanel plan={plan} isPaused={isPaused} onBack={goToMain} onDone={goToMain} />,
    withdraw: <WithdrawStep plan={plan} isPaused={isPaused} onBack={goToMain} />,
    cancel: (
      <CancelStep
        plan={plan}
        isPaused={isPaused}
        onBack={keepPlan}
        onCancelled={() => close(t('smartDca.manage.cancelled'))}
      />
    ),
    closed: <ClosedStep text={closedText} onClose={onClose} />,
  };

  return (
    <div className="flex min-h-20 flex-col gap-4 border-t border-subtle px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
      {steps[step]}
    </div>
  );
};
