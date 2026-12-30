import BigNumber from 'bignumber.js';

import type { SmartDcaPlan } from 'types';

import { getSmartDcaCancelUsdAmounts } from '..';

describe('getSmartDcaCancelUsdAmounts', () => {
  it('adds the holding and waiting amounts', () => {
    const plan = {
      holdingCents: new BigNumber(2000),
      waitingCents: new BigNumber(4050),
    } as SmartDcaPlan;

    expect(getSmartDcaCancelUsdAmounts(plan)).toEqual({
      usdAmount: 60.5,
      waitingUsdAmount: 40.5,
      holdingUsdAmount: 20,
    });
  });

  it('leaves the total out when either amount has no price', () => {
    const plan = { waitingCents: new BigNumber(4050) } as SmartDcaPlan;

    expect(getSmartDcaCancelUsdAmounts(plan)).toEqual({
      usdAmount: undefined,
      waitingUsdAmount: 40.5,
      holdingUsdAmount: undefined,
    });
  });
});
