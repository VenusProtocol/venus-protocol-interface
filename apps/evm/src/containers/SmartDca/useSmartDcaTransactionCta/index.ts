import BigNumber from 'bignumber.js';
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
  onSubmit: () => void;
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
  const [approvedTokensByPairId, setApprovedTokensByPairId] = useState<Record<number, string>>({});
  const { mutate: approve, isPending: isApproving } = useApproveSmartDcaToken();
  const approvedTokens = pair && approvedTokensByPairId[pair.pairId];
  const isApproved =
    !!approvedTokens && new BigNumber(approvedTokens).isGreaterThanOrEqualTo(amountTokens);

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

    if (isSubmitting && submitLabelKey === 'deposit') {
      return t('smartDca.cta.depositing');
    }

    if (isSubmitting) {
      return t('smartDca.cta.toppingUp');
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

  const handleClick = () => {
    if (!pair) {
      return;
    }

    if (isApproved) {
      onSubmit();
      return;
    }

    approve(
      { pairId: pair.pairId, amountTokens },
      {
        onSuccess: () =>
          setApprovedTokensByPairId(approved => ({
            ...approved,
            [pair.pairId]: amountTokens.toFixed(),
          })),
      },
    );
  };

  return {
    label: getLabel(),
    isLoading: isApproving || isSubmitting,
    isDisabled: isPaused || !isValid || isApproving || isSubmitting,
    onClick: handleClick,
  };
};
