import { fireEvent, screen, waitFor } from '@testing-library/react';
import BigNumber from 'bignumber.js';
import type { Mock } from 'vitest';

import fakeAccountAddress from '__mocks__/models/address';
import { getBalanceOf } from 'clients/api';
import { getSmartDcaMockData } from 'testUtils/getSmartDcaMockData';
import { renderComponent } from 'testUtils/render';

import { NewDcaPlanModal } from '..';

const config = {
  isPaused: false,
  feeRatePercentage: new BigNumber(0),
  maxSlippagePercentage: new BigNumber(0.1),
  minBuys: 2,
  maxBuys: 60,
};

describe('NewDcaPlanModal', () => {
  it('closes when the selected pair is no longer available', async () => {
    const { pairsData } = await getSmartDcaMockData();
    const [selectedPair, ...otherPairs] = pairsData.pairs;
    const handleClose = vi.fn();

    const { rerender } = renderComponent(
      <NewDcaPlanModal
        isOpen
        pairs={pairsData.pairs}
        config={config}
        initialValues={{ pairId: selectedPair.pairId }}
        handleClose={handleClose}
      />,
      { accountAddress: fakeAccountAddress },
    );

    expect(handleClose).not.toHaveBeenCalled();

    rerender(
      <NewDcaPlanModal
        isOpen
        pairs={otherPairs}
        config={config}
        initialValues={{ pairId: selectedPair.pairId }}
        handleClose={handleClose}
      />,
    );

    expect(handleClose).toHaveBeenCalled();
  });

  it('keeps the deposit to two decimals, also when Max fills the balance', async () => {
    const { pairsData } = await getSmartDcaMockData();
    const [pair] = pairsData.pairs;
    (getBalanceOf as Mock).mockImplementation(async () => ({
      balanceMantissa: new BigNumber('10235493.973957').shiftedBy(pair.stableToken.decimals),
    }));

    renderComponent(
      <NewDcaPlanModal
        isOpen
        pairs={pairsData.pairs}
        config={config}
        initialValues={{ pairId: pair.pairId }}
        handleClose={vi.fn()}
      />,
      { accountAddress: fakeAccountAddress },
    );
    const input = document.querySelector('#smart-dca-new-amount') as HTMLInputElement;

    fireEvent.change(input, { target: { value: '20.125' } });
    expect(input.value).toBe('20.12');

    await waitFor(() => expect(screen.getByRole('button', { name: 'Max' })).toBeEnabled());
    fireEvent.click(screen.getByRole('button', { name: 'Max' }));

    await waitFor(() => expect(input.value).toBe('10235493.97'));
  });
});
