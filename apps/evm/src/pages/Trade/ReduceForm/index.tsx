import BigNumber from 'bignumber.js';
import { useEffect, useMemo } from 'react';

import {
  useCloseTradePosition,
  useCloseTradePositionWithLoss,
  useCloseTradePositionWithProfit,
  useGetTradeReduceSwapQuotes,
  useReduceTradePositionWithLoss,
  useReduceTradePositionWithProfit,
} from 'clients/api';
import useDebounceValue from 'hooks/useDebounceValue';
import { useGetUserSlippageTolerance } from 'hooks/useGetUserSlippageTolerance';
import { VError } from 'libs/errors';
import { useTranslation } from 'libs/translations';
import { useAccountAddress } from 'libs/wallet';
import { usePositionForm } from 'pages/Trade/OperationForm/usePositionForm';
import { PositionForm } from 'pages/Trade/PositionForm';
import type { AssetBalanceMutation, TradePosition } from 'types';
import { areTokensEqual, convertTokensToMantissa } from 'utilities';
import { useStore } from '../ClosePositionModal/store';

export interface ReduceFormProps {
  position: TradePosition;
  closePosition?: boolean;
}

export const ReduceForm: React.FC<ReduceFormProps> = ({ position, closePosition = false }) => {
  const { t } = useTranslation();
  const { accountAddress } = useAccountAddress();
  const { userSlippageTolerancePercentage } = useGetUserSlippageTolerance();
  const { formValues, setFormValues } = usePositionForm({ position });

  const hideClosePositionModal = useStore(state => state.hideModal);

  const { mutateAsync: reducePositionWithProfit, isPending: isReducingPositionWithProfit } =
    useReduceTradePositionWithProfit({
      waitForConfirmation: true,
    });

  const { mutateAsync: reducePositionWithLoss, isPending: isReducingPositionWithLoss } =
    useReduceTradePositionWithLoss({
      waitForConfirmation: true,
    });

  const { mutateAsync: closePositionWithProfit, isPending: isClosingPositionWithProfit } =
    useCloseTradePositionWithProfit({
      waitForConfirmation: true,
      onSuccess: hideClosePositionModal,
    });

  const { mutateAsync: closePositionWithLoss, isPending: isClosingPositionWithLoss } =
    useCloseTradePositionWithLoss({
      waitForConfirmation: true,
      onSuccess: hideClosePositionModal,
    });

  const { mutateAsync: closeEmptyPosition, isPending: isClosingEmptyPosition } =
    useCloseTradePosition({
      waitForConfirmation: true,
      onSuccess: hideClosePositionModal,
    });

  const longAmountTokens = new BigNumber(formValues.longAmountTokens || 0);

  const _debouncedShortAmountTokens = useDebounceValue(formValues.shortAmountTokens);
  const debouncedShortAmountTokens = useMemo(
    () => new BigNumber(_debouncedShortAmountTokens || 0),
    [_debouncedShortAmountTokens],
  );

  const reduceRatio = useMemo(() => {
    if (closePosition) {
      return new BigNumber(1);
    }

    if (position.shortBalanceTokens.isZero()) {
      return new BigNumber(0);
    }

    return debouncedShortAmountTokens.dividedBy(position.shortBalanceTokens);
  }, [debouncedShortAmountTokens, position.shortBalanceTokens, closePosition]);

  const closeFractionPercentage = reduceRatio.multipliedBy(100).dp(2).toNumber();

  const {
    data: getTradeReduceSwapQuotesData,
    isLoading: isGetTradeReduceSwapQuotesLoading,
    error,
  } = useGetTradeReduceSwapQuotes(
    {
      dsaToken: position.dsaAsset.vToken.underlyingToken,
      shortToken: position.shortAsset.vToken.underlyingToken,
      shortAmountToRepayTokens: debouncedShortAmountTokens,
      longToken: position.longAsset.vToken.underlyingToken,
      longAmountToWithdrawTokens: longAmountTokens,
      closeFractionPercentage,
      isClosingPosition: closePosition,
      isPositionShortBalanceZero: position.shortBalanceTokens.isZero(),
      slippagePercentage: userSlippageTolerancePercentage,
      refundAddress: accountAddress,
    },
    {
      enabled: longAmountTokens?.isGreaterThan(0) || debouncedShortAmountTokens.isGreaterThan(0),
    },
  );

  const isAmountPending = formValues.shortAmountTokens !== _debouncedShortAmountTokens;
  const data = isAmountPending ? undefined : getTradeReduceSwapQuotesData;

  const pnlDsaTokens = data?.pnlDsaTokens;
  const repayWithProfitSwapQuote = data?.repayWithProfitSwapQuote;
  const repayWithLossSwapQuote = data?.repayWithLossSwapQuote;
  const profitSwapQuote = data?.profitSwapQuote;
  const lossSwapQuote = data?.lossSwapQuote;

  // Update long amount when short amount is updated
  useEffect(() => {
    if (closePosition) {
      return;
    }

    if (debouncedShortAmountTokens) {
      setFormValues(currFormValues => {
        let newLongAmountTokens = '';

        const sanitizedShortAmountTokens = new BigNumber(currFormValues.shortAmountTokens || 0);

        if (sanitizedShortAmountTokens.isGreaterThan(0)) {
          const newLongAmountToWithdrawTokens =
            position.longBalanceTokens.multipliedBy(reduceRatio);

          newLongAmountTokens = newLongAmountToWithdrawTokens
            .dp(position.longAsset.vToken.underlyingToken.decimals, BigNumber.ROUND_DOWN)
            .toFixed();
        }

        return {
          ...currFormValues,
          longAmountTokens: newLongAmountTokens,
        };
      });
    }
  }, [
    closePosition,
    setFormValues,
    reduceRatio,
    debouncedShortAmountTokens,
    position.longBalanceTokens,
    position.longAsset.vToken.underlyingToken,
  ]);

  // Keep short amount updated when fully closing position
  useEffect(() => {
    if (closePosition) {
      setFormValues(currFormValues => ({
        ...currFormValues,
        longAmountTokens: position.longBalanceTokens.toFixed(),
        shortAmountTokens: position.shortBalanceTokens.toFixed(),
      }));
    }
  }, [setFormValues, closePosition, position.longBalanceTokens, position.shortBalanceTokens]);

  let dsaBalanceUpdateTokens = new BigNumber(0);

  if (pnlDsaTokens) {
    dsaBalanceUpdateTokens = closePosition
      ? position.dsaBalanceTokens
      : pnlDsaTokens.absoluteValue();
  }

  const balanceMutations: AssetBalanceMutation[] = [
    {
      type: 'asset',
      vTokenAddress: position.dsaAsset.vToken.address,
      action: pnlDsaTokens?.isGreaterThan(0) && !closePosition ? 'supply' : 'withdraw',
      amountTokens: dsaBalanceUpdateTokens,
      balanceTokens: position.dsaBalanceTokens,
      label: t('trade.operationForm.openForm.collateral'),
    },
    {
      type: 'asset',
      vTokenAddress: position.longAsset.vToken.address,
      action: 'withdraw',
      amountTokens: new BigNumber(pnlDsaTokens ? longAmountTokens : 0),
      balanceTokens: position.longBalanceTokens,
      label: t('trade.operationForm.openForm.long'),
    },
    {
      type: 'asset',
      vTokenAddress: position.shortAsset.vToken.address,
      action: 'repay',
      amountTokens: new BigNumber(pnlDsaTokens ? debouncedShortAmountTokens : 0),
      balanceTokens: position.shortBalanceTokens,
      label: t('trade.operationForm.openForm.short'),
    },
  ];

  const handleSubmit = async () => {
    // Close empty position
    if (
      position.shortBalanceTokens.isZero() &&
      position.longBalanceTokens.isZero() &&
      closePosition
    ) {
      return closeEmptyPosition({
        longVTokenAddress: position.longAsset.vToken.address,
        shortVTokenAddress: position.shortAsset.vToken.address,
      });
    }

    const profitAmountMantissa =
      pnlDsaTokens &&
      convertTokensToMantissa({
        token: position.dsaAsset.vToken.underlyingToken,
        value: pnlDsaTokens,
      });

    const sanitizedProfitSwapQuote =
      profitSwapQuote?.direction === 'exact-in' ? profitSwapQuote : undefined;

    // Close position with empty short balance but non-empty long balance
    if (position.shortBalanceTokens.isZero() && closePosition) {
      return closePositionWithProfit({
        longVTokenAddress: position.longAsset.vToken.address,
        shortVTokenAddress: position.shortAsset.vToken.address,
        profitSwapQuote: sanitizedProfitSwapQuote,
        profitAmountMantissa:
          // If DSA token = long token, then we don't indicate how much profit is to be made as the
          // leftover long will simply be transferred to the user without going through a swap
          areTokensEqual(
            position.dsaAsset.vToken.underlyingToken,
            position.longAsset.vToken.underlyingToken,
          )
            ? new BigNumber(0)
            : profitAmountMantissa,
      });
    }

    const isReducingWithProfit = pnlDsaTokens?.isGreaterThan(0);
    const isReducingWithLoss = pnlDsaTokens?.isLessThan(0);
    const isReducingWithoutPnl = pnlDsaTokens?.isZero();

    // Reduce with profit
    if (
      isReducingWithProfit &&
      !closePosition &&
      repayWithProfitSwapQuote?.direction === 'approximate-out'
    ) {
      return reducePositionWithProfit({
        longVTokenAddress: position.longAsset.vToken.address,
        shortVTokenAddress: position.shortAsset.vToken.address,
        closeFractionPercentage,
        repaySwapQuote: repayWithProfitSwapQuote,
        profitSwapQuote: sanitizedProfitSwapQuote,
        profitAmountMantissa,
      });
    }

    // Close with profit
    if (
      isReducingWithProfit &&
      closePosition &&
      repayWithProfitSwapQuote?.direction === 'approximate-out'
    ) {
      return closePositionWithProfit({
        longVTokenAddress: position.longAsset.vToken.address,
        shortVTokenAddress: position.shortAsset.vToken.address,
        repaySwapQuote: repayWithProfitSwapQuote,
        profitSwapQuote: sanitizedProfitSwapQuote,
        profitAmountMantissa,
      });
    }

    const repayShortAmountMantissa = convertTokensToMantissa({
      token: position.shortAsset.vToken.underlyingToken,
      value: debouncedShortAmountTokens,
    });

    const sanitizedLossSwapQuote =
      lossSwapQuote?.direction === 'approximate-out' ? lossSwapQuote : undefined;

    // Reduce with loss
    if (isReducingWithLoss && !closePosition && repayWithLossSwapQuote?.direction === 'exact-in') {
      return reducePositionWithLoss({
        longVTokenAddress: position.longAsset.vToken.address,
        shortVTokenAddress: position.shortAsset.vToken.address,
        closeFractionPercentage,
        repaySwapQuote: repayWithLossSwapQuote,
        lossSwapQuote: sanitizedLossSwapQuote,
        repayShortAmountMantissa,
      });
    }

    // Close with loss
    if (isReducingWithLoss && closePosition && repayWithLossSwapQuote?.direction === 'exact-in') {
      return closePositionWithLoss({
        longVTokenAddress: position.longAsset.vToken.address,
        shortVTokenAddress: position.shortAsset.vToken.address,
        repaySwapQuote: repayWithLossSwapQuote,
        lossSwapQuote: sanitizedLossSwapQuote,
        repayShortAmountMantissa,
      });
    }

    // Reduce without PnL
    if (
      isReducingWithoutPnl &&
      !closePosition &&
      repayWithLossSwapQuote?.direction === 'exact-in'
    ) {
      return reducePositionWithLoss({
        longVTokenAddress: position.longAsset.vToken.address,
        shortVTokenAddress: position.shortAsset.vToken.address,
        closeFractionPercentage,
        repaySwapQuote: repayWithLossSwapQuote,
        repayShortAmountMantissa,
      });
    }

    // Close without PnL
    if (isReducingWithoutPnl && closePosition && repayWithLossSwapQuote?.direction === 'exact-in') {
      return closePositionWithLoss({
        longVTokenAddress: position.longAsset.vToken.address,
        shortVTokenAddress: position.shortAsset.vToken.address,
        repaySwapQuote: repayWithLossSwapQuote,
        repayShortAmountMantissa,
      });
    }

    // This case should never happen, as the form is only valid if all the quotes have been fetched
    throw new VError({
      type: 'unexpected',
      code: 'somethingWentWrong',
    });
  };

  const limitShortTokens = BigNumber.min(
    position.shortBalanceTokens,
    position.shortAsset.cashTokens,
  );

  const isSubmitting =
    isReducingPositionWithProfit ||
    isReducingPositionWithLoss ||
    isClosingPositionWithProfit ||
    isClosingPositionWithLoss ||
    isClosingEmptyPosition;

  const repaySwapQuote = pnlDsaTokens?.isGreaterThan(0)
    ? repayWithProfitSwapQuote
    : repayWithLossSwapQuote;

  return (
    <PositionForm
      action={closePosition ? 'close' : 'reduce'}
      onSubmit={handleSubmit}
      isSubmitting={isSubmitting}
      swapQuoteError={error ?? undefined}
      repaySwapQuote={repaySwapQuote}
      lossSwapQuote={lossSwapQuote}
      profitSwapQuote={profitSwapQuote}
      isLoading={isAmountPending || isGetTradeReduceSwapQuotesLoading}
      position={position}
      formValues={formValues}
      setFormValues={setFormValues}
      limitShortTokens={limitShortTokens}
      balanceMutations={balanceMutations}
      pnlDsaTokens={pnlDsaTokens}
      submitButtonLabel={
        closePosition
          ? t('trade.operationForm.reduceForm.submitButtonLabel.close')
          : t('trade.operationForm.reduceForm.submitButtonLabel.reduce')
      }
    />
  );
};
