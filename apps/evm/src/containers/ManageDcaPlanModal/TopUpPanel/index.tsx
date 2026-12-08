import { Button, TertiaryButton } from '@venusprotocol/ui';
import BigNumber from 'bignumber.js';
import { useEffect, useState } from 'react';

import { useTopUpSmartDcaPlan } from 'clients/api';
import { PLACEHOLDER_KEY } from 'constants/placeholders';
import { SMART_DCA_AMOUNT_DECIMAL_PLACES } from 'constants/smartDca';
import { AmountField } from 'containers/SmartDca/AmountField';
import { handleSmartDcaError } from 'containers/SmartDca/handleSmartDcaError';
import { useIsWrongChain } from 'containers/SmartDca/useIsWrongChain';
import { useSmartDcaTransactionCta } from 'containers/SmartDca/useSmartDcaTransactionCta';
import { useWalletBalance } from 'containers/SmartDca/useWalletBalance';
import { useTranslation } from 'libs/translations';
import type { SmartDcaPlan } from 'types';
import {
  convertTokensToMantissa,
  formatSmartDcaDate,
  formatSmartDcaTokenChange,
  formatSmartDcaTokens,
  getSmartDcaAmountError,
  getSmartDcaPlanActions,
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
  const { mutate: topUp, isPending } = useTopUpSmartDcaPlan({
    onError: error => handleSmartDcaError({ error, action: 'deposit', pair }),
  });
  const amountTokens = new BigNumber(amount || 0);
  const minAmountTokens = pair.minAmountPerBuyTokens.multipliedBy(plan.buysLeft);
  const errorType = getSmartDcaAmountError({ amountTokens, minAmountTokens, balanceTokens });
  const { canTopUp } = getSmartDcaPlanActions({ plan, isPaused: isPaused || isWrongChain });
  const isValid = canTopUp && amountTokens.isGreaterThan(0) && !errorType;
  const nextWaitingTokens = plan.waitingTokens.plus(isValid ? amountTokens : 0);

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
    isSubmitting: isPending,
    onSubmit: () =>
      topUp(
        {
          planId: plan.planId,
          amountMantissa: convertTokensToMantissa({ value: amountTokens, token: pair.stableToken }),
        },
        { onSuccess: onDone },
      ),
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
        onChange={setAmount}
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
        onMaxClick={() =>
          balanceTokens &&
          setAmount(
            balanceTokens
              .decimalPlaces(SMART_DCA_AMOUNT_DECIMAL_PLACES, BigNumber.ROUND_DOWN)
              .toFixed(),
          )
        }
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
