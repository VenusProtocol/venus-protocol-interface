import { useState } from 'react';

import { useTranslation } from 'libs/translations';
import type { SmartDcaPlan } from 'types';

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
  const goToMain = () => setStep('main');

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
          onCancel={() => setStep('cancel')}
          onTopUp={() => setStep('topUp')}
          onWithdraw={() => setStep('withdraw')}
        />
      ),
    topUp: <TopUpPanel plan={plan} isPaused={isPaused} onBack={goToMain} onDone={goToMain} />,
    withdraw: <WithdrawStep plan={plan} isPaused={isPaused} onBack={goToMain} />,
    cancel: (
      <CancelStep
        plan={plan}
        isPaused={isPaused}
        onBack={goToMain}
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
