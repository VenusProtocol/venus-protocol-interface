import BigNumber from 'bignumber.js';
import type { SmartDcaTx, SmartDcaTxType, Token } from 'types';
import { areAddressesEqual, convertMantissaToTokens } from 'utilities';
import type { ApiAccountHistoricalTransaction } from '../../types';
import { formatSmartDcaTxAmount } from './formatSmartDcaTxAmount';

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

  const stableAmount = formatSmartDcaTxAmount({
    token: stableToken,
    amountMantissa: apiTransaction.smartDcaStableAmountMantissa,
    priceMantissa: apiTransaction.smartDcaStableTokenPriceMantissa,
  });
  const assetAmount = formatSmartDcaTxAmount({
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
