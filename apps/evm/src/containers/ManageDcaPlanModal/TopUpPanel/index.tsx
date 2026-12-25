import { Button, TertiaryButton } from '@venusprotocol/ui';
import BigNumber from 'bignumber.js';
import { useEffect, useState } from 'react';

import { useTopUpSmartDcaPlan } from 'clients/api';
import { PLACEHOLDER_KEY } from 'constants/placeholders';
import { SMART_DCA_AMOUNT_DECIMAL_PLACES } from 'constants/smartDca';
import { AmountField } from 'containers/SmartDca/AmountField';
import { handleSmartDcaError } from 'containers/SmartDca/handleSmartDcaError';
import { useIsWrongChain } from 'containers/SmartDca/useIsWrongChain';
import { useSmartDcaAmountSetEvent } from 'containers/SmartDca/useSmartDcaAmountSetEvent';
import { useSmartDcaTransactionCta } from 'containers/SmartDca/useSmartDcaTransactionCta';
import { useWalletBalance } from 'containers/SmartDca/useWalletBalance';
import { useAnalytics } from 'libs/analytics';
import { isUserRejectedTxError } from 'libs/errors';
import { useTranslation } from 'libs/translations';
import type { SmartDcaPlan } from 'types';
import {
  convertTokensToMantissa,
  formatSmartDcaDate,
  formatSmartDcaTokenChange,
  formatSmartDcaTokens,
  getSmartDcaAmountError,
  getSmartDcaAnalyticInputError,
  getSmartDcaPlanActions,
  getSmartDcaPlanAnalyticContext,
  getSmartDcaUsdAmount,
} from 'utilities';

export interface TopUpPanelProps {
  plan: SmartDcaPlan;
  isPaused: boolean;
  onBack: () => void;
  onDone: () => void;
}

export const TopUpPanel: React.FC<TopUpPanelProps> = ({ plan, isPaused, onBack, onDone }) => {
  const { t, language } = useTranslation();
  const isWrongChain = useIsWrongChain();
  const [amount, setAmount] = useState('');
  const { pair } = plan;
  const balanceTokens = useWalletBalance({ token: pair.stableToken });
  const { captureAnalyticEvent } = useAnalytics();
  const planContext = getSmartDcaPlanAnalyticContext({ plan, isPaused });
  const { mutate: topUp, isPending } = useTopUpSmartDcaPlan({
    onError: (error, variables) => {
      if (variables.analyticProps && isUserRejectedTxError({ error })) {
        const { tokenAmountTokens: _tokenAmountTokens, ...rejectedProps } = variables.analyticProps;
        captureAnalyticEvent('dca_top_up_rejected', rejectedProps);
      }

      handleSmartDcaError({
        error,
        action: 'deposit',
        pair,
        onBlocked: blockReason =>
          captureAnalyticEvent('dca_action_blocked', {
            ...planContext,
            blockedAction: 'top_up',
            blockReason,
          }),
      });
    },
  });
  const amountTokens = new BigNumber(amount || 0);
  const minAmountTokens = pair.minAmountPerBuyTokens.multipliedBy(plan.buysLeft);
  const errorType = getSmartDcaAmountError({ amountTokens, minAmountTokens, balanceTokens });
  const { canTopUp } = getSmartDcaPlanActions({ plan, isPaused: isPaused || isWrongChain });
  const isValid = canTopUp && amountTokens.isGreaterThan(0) && !errorType;
  const nextWaitingTokens = plan.waitingTokens.plus(isValid ? amountTokens : 0);
  const usdAmount = getSmartDcaUsdAmount(
    pair.stablePriceCents && amountTokens.multipliedBy(pair.stablePriceCents),
  );

  const amountSetEvent = useSmartDcaAmountSetEvent({
    eventName: 'dca_top_up_amount_set',
    eventProps: amountTokens.isGreaterThan(0)
      ? {
          ...planContext,
          usdAmount,
          inputError: getSmartDcaAnalyticInputError({ amountError: errorType }),
        }
      : undefined,
  });

  const handleAmountChange = (value: string) => {
    setAmount(value);
    amountSetEvent.trigger(false);
  };

  const handleMaxClick = () => {
    if (!balanceTokens) {
      return;
    }

    setAmount(
      balanceTokens.decimalPlaces(SMART_DCA_AMOUNT_DECIMAL_PLACES, BigNumber.ROUND_DOWN).toFixed(),
    );
    amountSetEvent.trigger(true);
  };

  const handleTopUp = () => {
    const topUpAnalyticProps = { ...planContext, usdAmount };

    amountSetEvent.flush();
    captureAnalyticEvent('dca_top_up_initiated', topUpAnalyticProps);

    topUp(
      {
        planId: plan.planId,
        amountMantissa: convertTokensToMantissa({ value: amountTokens, token: pair.stableToken }),
        analyticProps: { ...topUpAnalyticProps, tokenAmountTokens: amountTokens.toNumber() },
      },
      { onSuccess: onDone },
    );
  };

  const errors = {
    belowMinimum: t('smartDca.error.belowMinimum', {
      minAmount: formatSmartDcaTokens({
        value: minAmountTokens,
        token: pair.stableToken,
        isStable: true,
        decimalPlaces: minAmountTokens.isInteger() ? 0 : 2,
      }),
    }),
    insufficientBalance: t('smartDca.error.insufficientBalance', {
      tokenSymbol: pair.stableToken.symbol,
    }),
  };

  useEffect(() => {
    if (!canTopUp && !isPending) {
      onBack();
    }
  }, [canTopUp, isPending, onBack]);

  const cta = useSmartDcaTransactionCta({
    pair,
    amountTokens,
    isValid,
    isPaused,
    submitLabelKey: 'topUp',
    planId: plan.planId,
    isSubmitting: isPending,
    onSubmit: handleTopUp,
  });

  const rows = [
    {
      label: t('smartDca.columns.waiting'),
      value: formatSmartDcaTokenChange({
        fromTokens: plan.waitingTokens,
        toTokens: nextWaitingTokens,
        token: pair.stableToken,
        isChanged: isValid,
      }),
    },
    {
      label: t('smartDca.topUp.nextBuy', {
        date: plan.nextBuyDate
          ? formatSmartDcaDate(plan.nextBuyDate, 'shortDate', language.bcp47Tag)
          : PLACEHOLDER_KEY,
      }),
      value: t('smartDca.approximately', {
        value: formatSmartDcaTokenChange({
          fromTokens: plan.nextBuyTokens,
          toTokens: plan.nextBuyTokens.plus(
            nextWaitingTokens.minus(plan.waitingTokens).dividedBy(plan.buysLeft || 1),
          ),
          token: pair.stableToken,
          isChanged: isValid,
        }),
      }),
    },
    {
      label: t('smartDca.topUp.remaining'),
      value: t('smartDca.plan.buys', { count: plan.buysLeft }),
    },
  ];

  return (
    <div className="flex w-full flex-col gap-3">
      <AmountField
        id="smart-dca-top-up"
        label={t('smartDca.topUp.label')}
        value={amount}
        onChange={handleAmountChange}
        pair={pair}
        hint={t('smartDca.topUp.minimumHint', {
          perBuy: formatSmartDcaTokens({
            value: pair.minAmountPerBuyTokens,
            token: pair.stableToken,
            isStable: true,
            decimalPlaces: pair.minAmountPerBuyTokens.isInteger() ? 0 : 2,
          }),
          total: formatSmartDcaTokens({
            value: minAmountTokens,
            token: pair.stableToken,
            isStable: true,
            decimalPlaces: minAmountTokens.isInteger() ? 0 : 2,
          }),
        })}
        error={errorType && errors[errorType]}
        balanceTokens={balanceTokens}
        onMaxClick={handleMaxClick}
      />

      <dl className="flex flex-col gap-2 text-sm">
        {rows.map(row => (
          <div key={row.label} className="flex justify-between gap-3">
            <dt className="text-secondary">{row.label}</dt>
            <dd className="font-semibold">{row.value}</dd>
          </div>
        ))}
      </dl>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <TertiaryButton className="min-w-34 px-6" disabled={cta.isLoading} onClick={onBack}>
          {t('smartDca.manage.back')}
        </TertiaryButton>
        <Button
          className="min-w-34 px-6"
          loading={cta.isLoading}
          disabled={cta.isDisabled}
          onClick={cta.onClick}
        >
          {cta.label}
        </Button>
      </div>
    </div>
  );
};
