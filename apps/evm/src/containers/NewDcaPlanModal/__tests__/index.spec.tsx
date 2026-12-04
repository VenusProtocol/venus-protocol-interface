import BigNumber from 'bignumber.js';

import fakeAccountAddress from '__mocks__/models/address';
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
});
