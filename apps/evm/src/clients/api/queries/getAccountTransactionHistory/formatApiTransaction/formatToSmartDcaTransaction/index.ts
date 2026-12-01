import BigNumber from 'bignumber.js';
import type { SmartDcaTx, SmartDcaTxType, Token, TxAmount } from 'types';
import {
  areAddressesEqual,
  convertDollarsToCents,
  convertMantissaToTokens,
  convertPriceMantissaToDollars,
} from 'utilities';
import type { ApiAccountHistoricalTransaction } from '../../types';

const formatAmount = ({
  token,
  amountMantissa,
  priceMantissa,
}: {
  token: Token;
  amountMantissa?: string | null;
  priceMantissa?: string | null;
}): TxAmount | undefined => {
  if (!amountMantissa) {
    return undefined;
  }

  const amountTokens = convertMantissaToTokens({ value: new BigNumber(amountMantissa), token });
  const priceCents = priceMantissa
    ? convertDollarsToCents(
        convertPriceMantissaToDollars({ priceMantissa, decimals: token.decimals }),
      )
    : undefined;

  return {
    token,
    amountTokens,
    amountCents: priceCents ? amountTokens.multipliedBy(priceCents).toNumber() : Number.NaN,
  };
};

export const formatToSmartDcaTransaction = ({
  tokens,
  apiTransaction,
  txType,
}: {
  tokens: Token[];
  apiTransaction: ApiAccountHistoricalTransaction;
  txType: SmartDcaTxType;
}): SmartDcaTx | undefined => {
  const {
    txHash: hash,
    txTimestamp: blockTimestamp,
    blockNumber,
    accountAddress,
    contractAddress,
    chainId,
    smartDcaStableAddress,
    smartDcaAssetAddress,
  } = apiTransaction;

  const stableToken =
    smartDcaStableAddress &&
    tokens.find(token => areAddressesEqual(token.address, smartDcaStableAddress));
  const assetToken =
    smartDcaAssetAddress &&
    tokens.find(token => areAddressesEqual(token.address, smartDcaAssetAddress));

  if (!stableToken || !assetToken) {
    return undefined;
  }

  const stableAmount = formatAmount({
    token: stableToken,
    amountMantissa: apiTransaction.smartDcaStableAmountMantissa,
    priceMantissa: apiTransaction.smartDcaStableTokenPriceMantissa,
  });
  const assetAmount = formatAmount({
    token: assetToken,
    amountMantissa: apiTransaction.smartDcaAssetAmountMantissa,
    priceMantissa: apiTransaction.smartDcaAssetTokenPriceMantissa,
  });

  return {
    txType,
    hash,
    blockTimestamp,
    blockNumber,
    accountAddress,
    contractAddress,
    chainId,
    stableToken,
    assetToken,
    stableAmount,
    assetAmount,
    planDepositedTokens: apiTransaction.smartDcaPlanDepositedMantissa
      ? convertMantissaToTokens({
          value: new BigNumber(apiTransaction.smartDcaPlanDepositedMantissa),
          token: stableToken,
        })
      : undefined,
    totalBuys: apiTransaction.smartDcaTotalBuys ?? undefined,
    completedBuys: apiTransaction.smartDcaCompletedBuys ?? undefined,
    isToCore: apiTransaction.smartDcaToCore ?? undefined,
  };
};
