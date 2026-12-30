import type { TFunction } from 'i18next';

import { PLACEHOLDER_KEY } from 'constants/placeholders';
import type { SmartDcaTx } from 'types';
import { formatSmartDcaTokens } from 'utilities';

import type { EventProps } from '../Event';
import { formatSmartDcaAmountEvent } from './formatSmartDcaAmountEvent';

export const formatToSmartDcaTxEvents = ({
  transaction,
  t,
}: {
  transaction: SmartDcaTx;
  t: TFunction;
}) => {
  const { txType, stableToken, assetToken, stableAmount, assetAmount, totalBuys, completedBuys } =
    transaction;
  const destination = transaction.isToCore
    ? t('account.transactions.smartDca.toCore')
    : t('account.transactions.smartDca.toWallet');
  const events: EventProps[] = [];

  const isDeposit = txType === 'smartDcaCreate' || txType === 'smartDcaTopUp';
  const isPayout = txType === 'smartDcaWithdraw' || txType === 'smartDcaClaim';
  const toWallet = t('account.transactions.smartDca.toWallet');

  if (isDeposit && stableAmount) {
    events.push(
      formatSmartDcaAmountEvent(stableAmount, t('account.transactions.txSource.smartDca')),
    );
  }

  if (isPayout && assetAmount) {
    events.push(formatSmartDcaAmountEvent(assetAmount, destination));
  }

  if (txType === 'smartDcaCancel' && assetAmount?.amountTokens.isGreaterThan(0)) {
    events.push(formatSmartDcaAmountEvent(assetAmount, toWallet));
  }

  if (txType === 'smartDcaCancel' && stableAmount) {
    events.push(formatSmartDcaAmountEvent(stableAmount, toWallet));
  }

  const buys = { completed: completedBuys ?? PLACEHOLDER_KEY, total: totalBuys ?? PLACEHOLDER_KEY };
  let planDescription = t('account.transactions.smartDca.buys', buys);

  if (txType === 'smartDcaCreate') {
    planDescription = t('account.transactions.smartDca.monthlyBuys', { count: totalBuys ?? 0 });
  } else if (txType === 'smartDcaCancel') {
    planDescription = t('account.transactions.smartDca.cancelledAt', buys);
  }

  events.push({
    token: assetToken,
    title: t('account.transactions.smartDca.planTitle', {
      assetSymbol: assetToken.symbol,
      amount: formatSmartDcaTokens({
        value: transaction.planDepositedTokens,
        token: stableToken,
        isStable: true,
        decimalPlaces: transaction.planDepositedTokens?.isInteger() ? 0 : 2,
      }),
    }),
    description: planDescription,
    isTitleWrapped: true,
  });

  return events;
};
