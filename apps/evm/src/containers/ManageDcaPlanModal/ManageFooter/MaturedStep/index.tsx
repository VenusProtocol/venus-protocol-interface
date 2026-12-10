import { Button, TertiaryButton } from '@venusprotocol/ui';
import { useState } from 'react';

import { type ClaimSmartDcaPlanInput, useClaimSmartDcaPlan } from 'clients/api';
import { PausedNotice } from 'containers/SmartDca/PausedNotice';
import { handleSmartDcaError } from 'containers/SmartDca/handleSmartDcaError';
import { useIsWrongChain } from 'containers/SmartDca/useIsWrongChain';
import { useTranslation } from 'libs/translations';
import type { SmartDcaPlan } from 'types';
import { formatSmartDcaTokens, getSmartDcaPlanActions } from 'utilities';

import { FooterNote } from '../FooterNote';

export interface MaturedStepProps {
  plan: SmartDcaPlan;
  isPaused: boolean;
  onClaimed: (text: string) => void;
}

export const MaturedStep: React.FC<MaturedStepProps> = ({ plan, isPaused, onClaimed }) => {
  const { t } = useTranslation();
  const isWrongChain = useIsWrongChain();
  const [destination, setDestination] = useState<ClaimSmartDcaPlanInput['destination']>();
  const { mutate: claim, isPending } = useClaimSmartDcaPlan({
    onError: error => handleSmartDcaError({ error, action: 'withdraw', pair: plan.pair }),
  });
  const actions = getSmartDcaPlanActions({ plan, isPaused: isPaused || isWrongChain });
  const holdingText = formatSmartDcaTokens({
    value: plan.holdingTokens,
    token: plan.pair.assetToken,
  });

  const handleClaim = (newDestination: ClaimSmartDcaPlanInput['destination']) => {
    setDestination(newDestination);
    claim(
      { planId: plan.planId, destination: newDestination },
      {
        onSuccess: () =>
          onClaimed(
            newDestination === 'core'
              ? t('smartDca.manage.claimedToCore', { amount: holdingText })
              : t('smartDca.manage.claimedToWallet', { amount: holdingText }),
          ),
        onSettled: () => setDestination(undefined),
      },
    );
  };

  return (
    <>
      <FooterNote label={t('smartDca.manage.claimable')} value={holdingText} />

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:flex-nowrap sm:items-center sm:justify-end">
        {isPaused && <PausedNotice />}

        <TertiaryButton
          className="min-w-34 px-6"
          loading={destination === 'wallet'}
          disabled={!actions.canClaim || isPending}
          onClick={() => handleClaim('wallet')}
        >
          {t('smartDca.manage.claimToWallet')}
        </TertiaryButton>

        <Button
          className="min-w-34 px-6"
          loading={destination === 'core'}
          disabled={!actions.canClaim || isPending}
          onClick={() => handleClaim('core')}
        >
          {t('smartDca.manage.claimToCore')}
        </Button>
      </div>
    </>
  );
};
