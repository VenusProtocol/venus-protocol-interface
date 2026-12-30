import type BigNumber from 'bignumber.js';

import { useApproveToken, useGetAllowance } from 'clients/api';
import { NULL_ADDRESS } from 'constants/address';
import { useIsWrongChain } from 'containers/SmartDca/useIsWrongChain';
import { useGetContractAddress } from 'hooks/useGetContractAddress';
import { useAnalytics } from 'libs/analytics';
import { isUserRejectedTxError } from 'libs/errors';
import { useTranslation } from 'libs/translations';
import { useAccountAddress } from 'libs/wallet';
import type { SmartDcaPair } from 'types';
import { convertMantissaToTokens, formatSmartDcaTokens } from 'utilities';
import { generatePseudoRandomRefetchInterval } from 'utilities/generatePseudoRandomRefetchInterval';

const refetchInterval = generatePseudoRandomRefetchInterval();

export interface UseSmartDcaTransactionCtaInput {
  pair: SmartDcaPair;
  amountTokens: BigNumber;
  isValid: boolean;
  isPaused: boolean;
  submitLabelKey: 'deposit' | 'topUp';
  planId?: string;
  isSubmitting: boolean;
  onSubmit: () => void;
}

export const useSmartDcaTransactionCta = ({
  pair,
  amountTokens,
  isValid,
  isPaused,
  submitLabelKey,
  planId,
  isSubmitting,
  onSubmit,
}: UseSmartDcaTransactionCtaInput) => {
  const { t } = useTranslation();
  const isWrongChain = useIsWrongChain();
  const { accountAddress } = useAccountAddress();
  const { captureAnalyticEvent } = useAnalytics();
  const { address: smartDcaAddress } = useGetContractAddress({ name: 'SmartDca' });
  const { mutate: approveToken, isPending: isApproving } = useApproveToken({
    waitForConfirmation: true,
  });
  const { data: allowanceData } = useGetAllowance(
    {
      token: pair.stableToken,
      spenderAddress: smartDcaAddress ?? NULL_ADDRESS,
      accountAddress: accountAddress ?? NULL_ADDRESS,
    },
    { enabled: !!smartDcaAddress && !!accountAddress, refetchInterval },
  );

  const allowanceTokens =
    allowanceData &&
    convertMantissaToTokens({ value: allowanceData.allowanceMantissa, token: pair.stableToken });
  const isApproved = !!allowanceTokens && allowanceTokens.isGreaterThanOrEqualTo(amountTokens);

  const amountText = formatSmartDcaTokens({
    value: amountTokens,
    token: pair.stableToken,
    isStable: true,
    decimalPlaces: amountTokens.isInteger() ? 0 : 2,
  });

  const getLabel = () => {
    if (isPaused) {
      return t('smartDca.cta.unavailable');
    }

    if (isApproving) {
      return t('smartDca.cta.approving', { tokenSymbol: pair.stableToken.symbol });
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

    if (allowanceTokens && !isApproved) {
      return t('smartDca.cta.approve', { tokenSymbol: pair.stableToken.symbol });
    }

    return submitLabelKey === 'deposit'
      ? t('smartDca.cta.deposit', { amount: amountText })
      : t('smartDca.cta.topUp', { amount: amountText });
  };

  const handleClick = () => {
    if (!smartDcaAddress || !allowanceTokens) {
      return;
    }

    if (isApproved) {
      onSubmit();
      return;
    }

    const approvalAnalyticProps = {
      variant: submitLabelKey === 'deposit' ? ('create' as const) : ('top_up' as const),
      assetSymbol: pair.assetToken.symbol,
      stablecoinSymbol: pair.stableToken.symbol,
      planId,
    };

    captureAnalyticEvent('dca_approval_initiated', approvalAnalyticProps);

    approveToken(
      {
        tokenAddress: pair.stableToken.address,
        spenderAddress: smartDcaAddress,
      },
      {
        onSuccess: () => captureAnalyticEvent('dca_approval_signed', approvalAnalyticProps),
        onError: error => {
          if (isUserRejectedTxError({ error })) {
            captureAnalyticEvent('dca_approval_rejected', approvalAnalyticProps);
          }
        },
      },
    );
  };

  return {
    label: getLabel(),
    isLoading: isApproving || isSubmitting || (isValid && !isPaused && !allowanceTokens),
    isDisabled:
      isPaused || isWrongChain || !isValid || isApproving || isSubmitting || !allowanceTokens,
    onClick: handleClick,
  };
};
