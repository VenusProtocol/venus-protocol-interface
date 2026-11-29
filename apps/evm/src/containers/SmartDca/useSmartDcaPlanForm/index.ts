import BigNumber from 'bignumber.js';

import { useTranslation } from 'libs/translations';
import type { SmartDcaConfig, SmartDcaPair } from 'types';
import { formatSmartDcaTokens, getSmartDcaAmountError, getSmartDcaProjection } from 'utilities';

export interface UseSmartDcaPlanFormInput {
  pair?: SmartDcaPair;
  config?: SmartDcaConfig;
  amount: string;
  months: string;
  balanceTokens?: BigNumber;
}

export const useSmartDcaPlanForm = ({
  pair,
  config,
  amount,
  months,
  balanceTokens,
}: UseSmartDcaPlanFormInput) => {
  const { t } = useTranslation();
  const minMonths = config?.minBuys ?? 2;
  const maxMonths = config?.maxBuys ?? 60;
  const amountTokens = new BigNumber(amount || 0);
  const monthsNumber = Number.parseInt(months, 10);
  const isMonthsValid =
    Number.isFinite(monthsNumber) && monthsNumber >= minMonths && monthsNumber <= maxMonths;
  const clampedMonths = Math.min(
    maxMonths,
    Math.max(minMonths, Number.isFinite(monthsNumber) ? monthsNumber : minMonths),
  );
  const minAmountTokens = (pair?.minAmountPerBuyTokens ?? new BigNumber(0)).multipliedBy(
    clampedMonths,
  );
  const firstBuyDate = pair?.newPlanFirstBuyDate ?? pair?.nextBuyDate ?? new Date();

  const amountErrorType = getSmartDcaAmountError({
    amountTokens,
    minAmountTokens,
    balanceTokens,
  });

  const formatTokens = (value: BigNumber) =>
    formatSmartDcaTokens({
      value,
      token: pair?.stableToken,
      isStable: true,
      decimalPlaces: value.isInteger() ? 0 : 2,
    });

  const errorMessages = {
    belowMinimum: t('smartDca.error.belowMinimum', { minAmount: formatTokens(minAmountTokens) }),
    insufficientBalance: t('smartDca.error.insufficientBalance', {
      tokenSymbol: pair?.stableToken.symbol,
    }),
  };

  const amountError = amountErrorType && errorMessages[amountErrorType];
  const hasMonthsError = months.trim() !== '' && !isMonthsValid;
  const isAmountEmpty = amountTokens.isNaN() || amountTokens.isLessThanOrEqualTo(0);
  const isValid = !isAmountEmpty && !amountErrorType && isMonthsValid;

  const amountHint = t('smartDca.form.minimumHint', {
    perBuy: formatTokens(pair?.minAmountPerBuyTokens ?? new BigNumber(0)),
    total: formatTokens(minAmountTokens),
  });

  const isProjectable = !isAmountEmpty && amountTokens.isGreaterThanOrEqualTo(minAmountTokens);

  const projection =
    pair && isProjectable && isMonthsValid
      ? getSmartDcaProjection({
          depositTokens: amountTokens,
          months: monthsNumber,
          firstBuyDate,
          nowDate: new Date(),
          stableApyPercentage: pair.stableApyPercentage ?? new BigNumber(0),
          assetApyPercentage: pair.assetApyPercentage ?? new BigNumber(0),
          feeRatePercentage: config?.feeRatePercentage ?? new BigNumber(0),
          stablePriceCents: pair.stablePriceCents ?? new BigNumber(100),
          assetPriceCents: pair.assetPriceCents ?? new BigNumber(1),
        })
      : undefined;

  const fixText = isAmountEmpty
    ? t('smartDca.projection.enterAmount')
    : t('smartDca.projection.fixField');

  return {
    amountTokens,
    monthsNumber: clampedMonths,
    minMonths,
    maxMonths,
    firstBuyDate,
    amountError,
    amountHint,
    hasMonthsError,
    isAmountEmpty,
    isValid,
    projection,
    fixText,
  };
};
