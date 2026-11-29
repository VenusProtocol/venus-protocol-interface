import { Button, TertiaryButton } from '@venusprotocol/ui';
import BigNumber from 'bignumber.js';
import { useState } from 'react';

import { useTopUpSmartDcaPlan } from 'clients/api';
import { PLACEHOLDER_KEY } from 'constants/placeholders';
import { AmountField } from 'containers/SmartDca/AmountField';
import { useSmartDcaTransactionCta } from 'containers/SmartDca/useSmartDcaTransactionCta';
import { useWalletBalance } from 'containers/SmartDca/useWalletBalance';
import { useTranslation } from 'libs/translations';
import type { SmartDcaPlan } from 'types';
import { formatSmartDcaDate, formatSmartDcaTokens, getSmartDcaAmountError } from 'utilities';

export interface TopUpPanelProps {
  plan: SmartDcaPlan;
  isPaused: boolean;
  onBack: () => void;
  onDone: () => void;
}

export const TopUpPanel: React.FC<TopUpPanelProps> = ({ plan, isPaused, onBack, onDone }) => {
  const { t } = useTranslation();
  const [amount, setAmount] = useState('');
  const { pair } = plan;
  const balanceTokens = useWalletBalance({ token: pair.stableToken });
  const { mutate: topUp, isPending } = useTopUpSmartDcaPlan();
  const amountTokens = new BigNumber(amount || 0);
  const minAmountTokens = pair.minAmountPerBuyTokens.multipliedBy(plan.buysLeft);
  const errorType = getSmartDcaAmountError({ amountTokens, minAmountTokens, balanceTokens });
  const isValid = amountTokens.isGreaterThan(0) && !errorType;
  const nextWaitingTokens = plan.waitingTokens.plus(isValid ? amountTokens : 0);

  const formatStable = (value: BigNumber) =>
    formatSmartDcaTokens({
      value,
      token: pair.stableToken,
      isStable: true,
      decimalPlaces: value.isInteger() ? 0 : 2,
    });

  const errors = {
    belowMinimum: t('smartDca.error.belowMinimum', { minAmount: formatStable(minAmountTokens) }),
    insufficientBalance: t('smartDca.error.insufficientBalance', {
      tokenSymbol: pair.stableToken.symbol,
    }),
  };

  const cta = useSmartDcaTransactionCta({
    pair,
    amountTokens,
    isValid,
    isPaused,
    submitLabelKey: 'topUp',
    isSubmitting: isPending,
    onSubmit: () => topUp({ planId: plan.planId, amountTokens }, { onSuccess: onDone }),
  });

  const arrow = (from: BigNumber, to: BigNumber) =>
    isValid ? `${formatStable(from)} → ${formatStable(to)}` : formatStable(from);

  const rows = [
    { label: t('smartDca.columns.waiting'), value: arrow(plan.waitingTokens, nextWaitingTokens) },
    {
      label: t('smartDca.topUp.nextBuy', {
        date: plan.nextBuyDate
          ? formatSmartDcaDate(plan.nextBuyDate, 'shortDate')
          : PLACEHOLDER_KEY,
      }),
      value: t('smartDca.approximately', {
        value: arrow(
          plan.waitingTokens.dividedBy(plan.buysLeft || 1),
          nextWaitingTokens.dividedBy(plan.buysLeft || 1),
        ),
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
          perBuy: formatStable(pair.minAmountPerBuyTokens),
          total: formatStable(minAmountTokens),
        })}
        error={errorType && errors[errorType]}
        balanceTokens={balanceTokens}
        onMaxClick={() => balanceTokens && setAmount(balanceTokens.toFixed())}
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
