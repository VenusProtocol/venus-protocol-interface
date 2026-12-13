import { Button } from '@venusprotocol/ui';
import BigNumber from 'bignumber.js';
import { useState } from 'react';

import { useCreateSmartDcaPlan } from 'clients/api';
import { Modal } from 'components';
import { SMART_DCA_AMOUNT_DECIMAL_PLACES, SMART_DCA_DEFAULT_MONTHS } from 'constants/smartDca';
import { AmountField } from 'containers/SmartDca/AmountField';
import { DialogTitle } from 'containers/SmartDca/DialogTitle';
import { MonthsField } from 'containers/SmartDca/MonthsField';
import { PausedNotice } from 'containers/SmartDca/PausedNotice';
import { PlanProjection } from 'containers/SmartDca/PlanProjection';
import { ScheduleLine } from 'containers/SmartDca/ScheduleLine';
import { handleSmartDcaError } from 'containers/SmartDca/handleSmartDcaError';
import { useSmartDcaPlanForm } from 'containers/SmartDca/useSmartDcaPlanForm';
import { useSmartDcaTransactionCta } from 'containers/SmartDca/useSmartDcaTransactionCta';
import { useWalletBalance } from 'containers/SmartDca/useWalletBalance';
import { useTranslation } from 'libs/translations';
import { useAccountAddress, useAuthModal } from 'libs/wallet';
import type { SmartDcaConfig, SmartDcaPair } from 'types';
import {
  convertTokensToMantissa,
  formatPercentageToReadableValue,
  formatSmartDcaCents,
} from 'utilities';

import { PlanTerms } from '../PlanTerms';

export interface NewPlanDialogProps {
  isOpen: boolean;
  pair: SmartDcaPair;
  pairs: SmartDcaPair[];
  config: SmartDcaConfig;
  initialAmount?: string;
  initialMonths?: string;
  onPairChange: (pairId: number) => void;
  handleClose: () => void;
}

export const NewPlanDialog: React.FC<NewPlanDialogProps> = ({
  isOpen,
  pair,
  pairs,
  config,
  initialAmount,
  initialMonths,
  onPairChange,
  handleClose,
}) => {
  const { t } = useTranslation();
  const { accountAddress } = useAccountAddress();
  const { openAuthModal } = useAuthModal();
  const [amount, setAmount] = useState(initialAmount ?? '');
  const [months, setMonths] = useState(initialMonths ?? String(SMART_DCA_DEFAULT_MONTHS));
  const [isDone, setIsDone] = useState(false);
  const { mutate: createPlan, isPending: isCreating } = useCreateSmartDcaPlan({
    onError: error => handleSmartDcaError({ error, action: 'deposit', pair }),
  });

  const stablePairs = pairs.filter(
    item =>
      item.assetToken.address === pair.assetToken.address &&
      (!item.isPaused || item.pairId === pair.pairId),
  );
  const balanceTokens = useWalletBalance({ token: pair.stableToken });
  const form = useSmartDcaPlanForm({ pair, config, amount, months, balanceTokens });
  const runningBuyDate = pair.isLocked ? pair.nextBuyDate : undefined;

  const cta = useSmartDcaTransactionCta({
    pair,
    amountTokens: form.amountTokens,
    isValid: form.isValid,
    isPaused: config.isPaused || pair.isPaused,
    submitLabelKey: 'deposit',
    isSubmitting: isCreating,
    onSubmit: () =>
      createPlan(
        {
          pairId: pair.pairId,
          amountMantissa: convertTokensToMantissa({
            value: form.amountTokens,
            token: pair.stableToken,
          }),
          buys: form.monthsNumber,
        },
        { onSuccess: () => setIsDone(true) },
      ),
  });

  let footerButton = (
    <Button
      className="min-w-34 px-6"
      loading={cta.isLoading}
      disabled={cta.isDisabled}
      onClick={cta.onClick}
    >
      {cta.label}
    </Button>
  );

  if (!accountAddress) {
    footerButton = (
      <Button className="min-w-34 px-6" onClick={() => openAuthModal({})}>
        {t('connectWallet.connectButton')}
      </Button>
    );
  }

  if (isDone) {
    footerButton = (
      <Button className="min-w-34 px-6" onClick={handleClose}>
        {t('smartDca.cta.viewMyPlans')}
      </Button>
    );
  }

  return (
    <Modal
      isOpen={isOpen}
      handleClose={handleClose}
      className="max-w-240"
      noHorizontalPadding
      contentClassName="pb-0 md:pb-0"
      title={
        <DialogTitle
          token={pair.assetToken}
          title={t('smartDca.newPlan.title', { tokenSymbol: pair.assetToken.symbol })}
          priceCents={pair.assetPriceCents}
        />
      }
    >
      <div className="grid grid-cols-1 px-4 pb-6 sm:px-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="flex flex-col gap-5 lg:pr-10">
          <AmountField
            id="smart-dca-new-amount"
            label={t('smartDca.form.youDeposit')}
            value={amount}
            onChange={setAmount}
            pair={pair}
            stablePairs={stablePairs}
            onPairChange={onPairChange}
            hint={form.amountHint}
            error={form.amountError}
            balanceTokens={balanceTokens}
            onMaxClick={() =>
              balanceTokens &&
              setAmount(
                balanceTokens
                  .decimalPlaces(SMART_DCA_AMOUNT_DECIMAL_PLACES, BigNumber.ROUND_DOWN)
                  .toFixed(),
              )
            }
            disabled={isDone}
          />

          <MonthsField
            id="smart-dca-new-months"
            value={months}
            onChange={setMonths}
            minMonths={form.minMonths}
            maxMonths={form.maxMonths}
            hasError={form.hasMonthsError}
            disabled={isDone}
            footer={
              <ScheduleLine firstBuyDate={form.firstBuyDate} runningBuyDate={runningBuyDate} />
            }
          />

          <PlanTerms
            feeRatePercentage={config.feeRatePercentage}
            maxSlippagePercentage={config.maxSlippagePercentage}
          />

          <p className="text-b1r text-secondary">
            {t('smartDca.form.assumption', {
              assetSymbol: pair.assetToken.symbol,
              price: formatSmartDcaCents({ value: pair.assetPriceCents }),
              stableSymbol: pair.stableToken.symbol,
              stableApy: formatPercentageToReadableValue(pair.stableApyPercentage),
              assetApy: formatPercentageToReadableValue(pair.assetApyPercentage),
            })}
          </p>
        </div>

        <PlanProjection
          className="border-subtle max-lg:mt-6 max-lg:border-t max-lg:pt-6 lg:border-l lg:pl-10"
          stableToken={pair.stableToken}
          assetToken={pair.assetToken}
          stableApyPercentage={pair.stableApyPercentage}
          assetApyPercentage={pair.assetApyPercentage}
          stablePriceCents={pair.stablePriceCents}
          assetPriceCents={pair.assetPriceCents}
          months={form.monthsNumber}
          firstBuyDate={form.firstBuyDate}
          projection={form.projection}
          fixText={form.fixText}
          extraLabel={t('smartDca.projection.extra', { tokenSymbol: pair.assetToken.symbol })}
        />
      </div>

      <div className="flex flex-col gap-3 border-t border-subtle px-4 py-4 sm:flex-row sm:items-center sm:justify-end sm:px-6">
        {config.isPaused && <PausedNotice className="sm:mr-auto" />}

        {footerButton}
      </div>
    </Modal>
  );
};
