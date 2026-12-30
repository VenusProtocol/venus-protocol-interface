import { Button, cn } from '@venusprotocol/ui';
import { useState } from 'react';

import { Card, InfoIcon, Select, type SelectOption, TokenIcon } from 'components';
import { SMART_DCA_DEFAULT_DEPOSIT_TOKENS, SMART_DCA_DEFAULT_MONTHS } from 'constants/smartDca';
import { AmountField } from 'containers/SmartDca/AmountField';
import { MonthsField } from 'containers/SmartDca/MonthsField';
import { PausedNotice } from 'containers/SmartDca/PausedNotice';
import { PlanProjection } from 'containers/SmartDca/PlanProjection';
import { ScheduleLine } from 'containers/SmartDca/ScheduleLine';
import { useIsWrongChain } from 'containers/SmartDca/useIsWrongChain';
import { useSmartDcaAmountSetEvent } from 'containers/SmartDca/useSmartDcaAmountSetEvent';
import { useSmartDcaPlanForm } from 'containers/SmartDca/useSmartDcaPlanForm';
import { useTranslation } from 'libs/translations';
import { useAccountAddress, useAuthModal } from 'libs/wallet';
import type { SmartDcaConfig, SmartDcaPair } from 'types';
import {
  formatPercentageToReadableValue,
  formatSmartDcaCents,
  getSmartDcaAnalyticInputError,
  getSmartDcaAnalyticPeriod,
  getSmartDcaUsdAmount,
  groupSmartDcaPairsByAsset,
} from 'utilities';

export interface PlanPreviewValues {
  pairId: number;
  amount: string;
  months: string;
}

export interface PlanPreviewProps {
  pairs: SmartDcaPair[];
  config: SmartDcaConfig;
  onStart: (values: PlanPreviewValues) => void;
}

export const PlanPreview: React.FC<PlanPreviewProps> = ({ pairs, config, onStart }) => {
  const isWrongChain = useIsWrongChain();
  const { t } = useTranslation();
  const { accountAddress } = useAccountAddress();
  const { openAuthModal } = useAuthModal();
  const [pairId, setPairId] = useState(pairs[0]?.pairId);
  const [amount, setAmount] = useState(String(SMART_DCA_DEFAULT_DEPOSIT_TOKENS));
  const [months, setMonths] = useState(String(SMART_DCA_DEFAULT_MONTHS));

  const pair = pairs.find(item => item.pairId === pairId) ?? pairs[0];
  const assetGroups = groupSmartDcaPairsByAsset(pairs);
  const stablePairs = pairs.filter(item => item.assetToken.address === pair?.assetToken.address);

  const form = useSmartDcaPlanForm({ pair, config, amount, months });
  const enteredMonths = Number.parseInt(months, 10);

  const amountSetEvent = useSmartDcaAmountSetEvent({
    eventName: 'dca_preview_amount_set',
    eventProps:
      pair && !form.isAmountEmpty
        ? {
            assetSymbol: pair.assetToken.symbol,
            stablecoinSymbol: pair.stableToken.symbol,
            usdAmount: getSmartDcaUsdAmount(
              pair.stablePriceCents && form.amountTokens.multipliedBy(pair.stablePriceCents),
            ),
            totalBuys: Number.isFinite(enteredMonths) ? enteredMonths : undefined,
            inputError: getSmartDcaAnalyticInputError({
              amountError: form.amountErrorType,
              isMonthsValid: !form.hasMonthsError,
            }),
            period: getSmartDcaAnalyticPeriod({ pair, isPaused: config.isPaused }),
          }
        : undefined,
  });

  if (!pair) {
    return undefined;
  }

  const runningBuyDate = pair.isLocked ? pair.nextBuyDate : undefined;

  const assetOptions: SelectOption<string>[] = assetGroups.map(group => ({
    value: group.assetToken.address,
    label: ({ isRenderedInButton }) => (
      <span className="flex w-full items-center justify-between gap-6">
        <span className={cn('inline-flex items-center gap-2.5', isRenderedInButton && 'text-p3s')}>
          <TokenIcon token={group.assetToken} size={isRenderedInButton ? 'lg' : 'md'} />
          {group.assetToken.symbol}
        </span>
        <span className="text-b1r text-secondary">
          {formatSmartDcaCents({ value: group.assetPriceCents })}
        </span>
      </span>
    ),
  }));

  const handleAssetChange = (assetAddress: string) => {
    const nextPair =
      pairs.find(
        item =>
          item.assetToken.address === assetAddress &&
          item.stableToken.address === pair.stableToken.address,
      ) ?? pairs.find(item => item.assetToken.address === assetAddress);

    if (nextPair) {
      setPairId(nextPair.pairId);
      amountSetEvent.trigger();
    }
  };

  const handleAmountChange = (value: string) => {
    setAmount(value);
    amountSetEvent.trigger();
  };

  const handleStablePairChange = (nextPairId: number) => {
    setPairId(nextPairId);
    amountSetEvent.trigger();
  };

  const handleMonthsChange = (value: string) => {
    setMonths(value);
    amountSetEvent.trigger();
  };

  let cta = (
    <Button
      className="w-full"
      onClick={() => openAuthModal({ analyticVariant: 'dca_landing_preview' })}
    >
      {t('smartDca.preview.connectToStart')}
    </Button>
  );

  if (config.isPaused) {
    cta = (
      <div className="flex flex-col gap-3">
        <PausedNotice />
        <Button className="w-full" disabled>
          {t('smartDca.cta.unavailable')}
        </Button>
      </div>
    );
  } else if (accountAddress) {
    cta = (
      <Button
        className="w-full"
        disabled={!form.isValid || isWrongChain}
        onClick={() => {
          amountSetEvent.flush();
          onStart({ pairId: pair.pairId, amount, months });
        }}
      >
        {form.isValid ? t('smartDca.preview.startThisPlan') : t('smartDca.cta.enterValidAmount')}
      </Button>
    );
  }

  return (
    <section aria-labelledby="smart-dca-preview-heading" className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-1.5">
          <h2 id="smart-dca-preview-heading" className="text-lg font-semibold">
            {t('smartDca.preview.title')}
          </h2>
          <InfoIcon
            tooltip={t('smartDca.form.assumption', {
              assetSymbol: pair.assetToken.symbol,
              price: formatSmartDcaCents({ value: pair.assetPriceCents }),
              stableSymbol: pair.stableToken.symbol,
              stableApy: formatPercentageToReadableValue(pair.stableApyPercentage),
              assetApy: formatPercentageToReadableValue(pair.assetApyPercentage),
            })}
          />
        </div>
        <p className="text-sm text-secondary">{t('smartDca.preview.intro')}</p>
      </div>

      <Card variant="glass" className="p-2">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div className="flex flex-col gap-5 p-2 lg:pr-10">
            <AmountField
              id="smart-dca-preview-amount"
              label={t('smartDca.form.youDeposit')}
              value={amount}
              onChange={handleAmountChange}
              pair={pair}
              stablePairs={stablePairs}
              onPairChange={handleStablePairChange}
              hint={form.amountHint}
              error={form.amountError}
            />

            <div className="flex flex-col gap-2">
              <span className="text-b1r text-secondary">{t('smartDca.form.youBuy')}</span>
              <Select
                value={pair.assetToken.address}
                options={assetOptions}
                onChange={value => handleAssetChange(String(value))}
                size="large"
                variant="primary"
                menuTitle={t('smartDca.form.buy')}
                buttonClassName="h-14 rounded-xl"
              />
            </div>

            <MonthsField
              id="smart-dca-preview-months"
              value={months}
              onChange={handleMonthsChange}
              minMonths={form.minMonths}
              maxMonths={form.maxMonths}
              hasError={form.hasMonthsError}
              footer={
                <ScheduleLine firstBuyDate={form.firstBuyDate} runningBuyDate={runningBuyDate} />
              }
            />

            <div className="mt-auto">{cta}</div>
          </div>

          <PlanProjection
            className="border-subtle p-2 max-lg:mt-6 max-lg:border-t max-lg:pt-6 lg:border-l lg:pl-10"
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
            extraLabel={t('smartDca.projection.extraBought', {
              tokenSymbol: pair.assetToken.symbol,
            })}
            barsClassName="h-53"
          />
        </div>
      </Card>
    </section>
  );
};
