import type BigNumber from 'bignumber.js';
import { useState } from 'react';

import { useApproveSmartDcaToken } from 'clients/api';
import { useTranslation } from 'libs/translations';
import type { SmartDcaPair } from 'types';
import { formatSmartDcaTokens } from 'utilities';

export interface UseSmartDcaTransactionCtaInput {
  pair?: SmartDcaPair;
  amountTokens: BigNumber;
  isValid: boolean;
  isPaused: boolean;
  submitLabelKey: 'deposit' | 'topUp';
  isSubmitting: boolean;
  onSubmit: () => Promise<unknown>;
}

export const useSmartDcaTransactionCta = ({
  pair,
  amountTokens,
  isValid,
  isPaused,
  submitLabelKey,
  isSubmitting,
  onSubmit,
}: UseSmartDcaTransactionCtaInput) => {
  const { t } = useTranslation();
  const [approvedPairIds, setApprovedPairIds] = useState<number[]>([]);
  const { mutateAsync: approve, isPending: isApproving } = useApproveSmartDcaToken();
  const isApproved = !!pair && approvedPairIds.includes(pair.pairId);

  const amountText = formatSmartDcaTokens({
    value: amountTokens,
    token: pair?.stableToken,
    isStable: true,
    decimalPlaces: amountTokens.isInteger() ? 0 : 2,
  });

  const getLabel = () => {
    if (isPaused) {
      return t('smartDca.cta.unavailable');
    }

    if (isApproving) {
      return t('smartDca.cta.approving', { tokenSymbol: pair?.stableToken.symbol });
    }

    if (isSubmitting) {
      return submitLabelKey === 'deposit'
        ? t('smartDca.cta.depositing')
        : t('smartDca.cta.toppingUp');
    }

    if (!isValid) {
      return t('smartDca.cta.enterValidAmount');
    }

    if (!isApproved) {
      return t('smartDca.cta.approve', { amount: amountText });
    }

    return submitLabelKey === 'deposit'
      ? t('smartDca.cta.deposit', { amount: amountText })
      : t('smartDca.cta.topUp', { amount: amountText });
  };

  const handleClick = async () => {
    if (!pair) {
      return;
    }

    if (!isApproved) {
      await approve({ pairId: pair.pairId, amountTokens });
      setApprovedPairIds(ids => [...ids, pair.pairId]);
      return;
    }

    await onSubmit();
  };

  return {
    label: getLabel(),
    isLoading: isApproving || isSubmitting,
    isDisabled: isPaused || !isValid || isApproving || isSubmitting,
    onClick: handleClick,
  };
};
