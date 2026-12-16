import { screen } from '@testing-library/react';
import BigNumber from 'bignumber.js';

import { busd, xvs } from '__mocks__/models/tokens';
import { renderComponent } from 'testUtils/render';
import type { SmartDcaTx } from 'types';

import { Events } from '..';

const stableAmount = {
  token: busd,
  amountTokens: new BigNumber(10756.77),
  amountCents: 1075677,
};

const baseTransaction: SmartDcaTx = {
  accountAddress: '0x1000000000000000000000000000000000000000',
  blockNumber: '1',
  blockTimestamp: new Date('2026-01-01T00:00:00.000Z'),
  chainId: xvs.chainId,
  contractAddress: '0x2000000000000000000000000000000000000000',
  hash: '0x1',
  txType: 'smartDcaTopUp',
  stableToken: busd,
  assetToken: xvs,
  planDepositedTokens: new BigNumber(10756.77),
  totalBuys: 12,
  completedBuys: 3,
  stableAmount,
};

const getPlanTitle = () => screen.getByText(`${xvs.symbol} plan · 10,756.77 ${busd.symbol}`);

describe('Events', () => {
  it('gives the plan event the free columns and lets its name wrap instead of cutting it', () => {
    renderComponent(<Events transaction={baseTransaction} />);

    const planTitle = getPlanTitle();

    expect(planTitle).toHaveClass('break-words');
    expect(planTitle).not.toHaveClass('truncate');
    expect(planTitle.closest('.sm\\:col-span-2')).not.toBeNull();
  });

  it('keeps one column per event when the row has three events', () => {
    renderComponent(
      <Events
        transaction={{
          ...baseTransaction,
          txType: 'smartDcaCancel',
          assetAmount: { token: xvs, amountTokens: new BigNumber(1), amountCents: 100 },
        }}
      />,
    );

    const planTitle = getPlanTitle();

    expect(planTitle).toHaveClass('break-words');
    expect(planTitle.closest('[class*="col-span"]')).toBeNull();
  });
});
