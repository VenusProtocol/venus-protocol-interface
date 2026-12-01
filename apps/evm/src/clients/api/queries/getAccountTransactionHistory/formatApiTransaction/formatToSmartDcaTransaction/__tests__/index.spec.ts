import { tokens } from '@venusprotocol/chains';

import fakeAccountAddress from '__mocks__/models/address';

import { ChainId } from 'types';

import { formatToSmartDcaTransaction } from '..';
import type { ApiAccountHistoricalTransaction } from '../../../types';

const apiTransaction = {
  id: '0x01-1-97',
  chainId: ChainId.BSC_TESTNET,
  txHash: '0x0000000000000000000000000000000000000000000000000000000000000001',
  txIndex: 1,
  txTimestamp: new Date('2026-11-27T09:13:53.000Z'),
  blockNumber: '145145370',
  txType: 'smart_dca_create',
  accountAddress: fakeAccountAddress,
  contractAddress: '0x3066D1E43F56d908A292B5C4B9D0d38Eb7091515',
  smartDcaPlanId: '6',
  smartDcaPairId: 4,
  smartDcaToCore: null,
  smartDcaStableAddress: '0x16227D60f7a0e586C66B005219dfc887D13C9531',
  smartDcaStableAmountMantissa: '30000000',
  smartDcaAssetAddress: '0xae13d989daC2f0dEbFf460aC112a837C89BAa7cd',
  smartDcaAssetAmountMantissa: null,
  smartDcaStableTokenPriceMantissa: '1000000000000000000000000000000',
  smartDcaAssetTokenPriceMantissa: null,
  smartDcaPlanDepositedMantissa: '60000000',
  smartDcaTotalBuys: 3,
  smartDcaCompletedBuys: 0,
} as unknown as ApiAccountHistoricalTransaction;

describe('formatToSmartDcaTransaction', () => {
  it('formats a create plan row with the stablecoin amount and plan details', () => {
    const transaction = formatToSmartDcaTransaction({
      tokens: tokens[ChainId.BSC_TESTNET],
      apiTransaction,
      txType: 'smartDcaCreate',
    });

    expect(transaction?.stableToken.symbol).toBe('USDC');
    expect(transaction?.assetToken.symbol).toBe('WBNB');
    expect(transaction?.stableAmount?.amountTokens.toFixed()).toBe('30');
    expect(transaction?.stableAmount?.amountCents).toBe(3000);
    expect(transaction?.assetAmount).toBeUndefined();
    expect(transaction?.planDepositedTokens?.toFixed()).toBe('60');
    expect(transaction?.totalBuys).toBe(3);
  });

  it('skips rows whose tokens are unknown', () => {
    expect(
      formatToSmartDcaTransaction({ tokens: [], apiTransaction, txType: 'smartDcaCreate' }),
    ).toBeUndefined();
  });
});
