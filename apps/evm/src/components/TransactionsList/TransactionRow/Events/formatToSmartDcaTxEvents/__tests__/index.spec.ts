import BigNumber from 'bignumber.js';

import { busd, xvs } from '__mocks__/models/tokens';
import { t } from 'libs/translations';
import type { SmartDcaTx } from 'types';

import { formatToSmartDcaTxEvents } from '..';

const baseTransaction: SmartDcaTx = {
  accountAddress: '0x1000000000000000000000000000000000000000',
  blockNumber: '1',
  blockTimestamp: new Date('2026-01-01T00:00:00.000Z'),
  chainId: xvs.chainId,
  contractAddress: '0x2000000000000000000000000000000000000000',
  hash: '0x1',
  txType: 'smartDcaCreate',
  stableToken: busd,
  assetToken: xvs,
  totalBuys: 2,
};

const getPlanTitle = (planDepositedTokens?: BigNumber) =>
  formatToSmartDcaTxEvents({ transaction: { ...baseTransaction, planDepositedTokens }, t }).at(-1)
    ?.title;

describe('formatToSmartDcaTxEvents', () => {
  it('titles the plan with its full deposit, like the Manage header', () => {
    expect(getPlanTitle(new BigNumber(2100))).toBe(`${xvs.symbol} plan · 2,100 ${busd.symbol}`);
    expect(getPlanTitle(new BigNumber(1006))).toBe(`${xvs.symbol} plan · 1,006 ${busd.symbol}`);
    expect(getPlanTitle(new BigNumber(1250.5))).toBe(
      `${xvs.symbol} plan · 1,250.50 ${busd.symbol}`,
    );
  });

  it('shows a placeholder when the deposit is unknown', () => {
    expect(getPlanTitle(undefined)).toBe(`${xvs.symbol} plan · -`);
  });
});
