import BigNumber from 'bignumber.js';

import { busd, xvs } from '__mocks__/models/tokens';
import { renderComponent } from 'testUtils/render';
import type { SmartDcaPlan } from 'types';

import { BuyBricks } from '..';

const makePlan = ({ totalBuys, completedBuys }: { totalBuys: number; completedBuys: number }) =>
  ({
    totalBuys,
    completedBuys,
    buys: [],
    nextBuyTokens: new BigNumber(0),
    pair: { stableToken: busd, assetToken: xvs },
  }) as unknown as SmartDcaPlan;

describe('BuyBricks', () => {
  it('renders one brick per buy for short plans', () => {
    const { container } = renderComponent(
      <BuyBricks plan={makePlan({ totalBuys: 12, completedBuys: 5 })} />,
    );

    expect(container.firstElementChild?.children).toHaveLength(12);
  });

  it('renders one brick per buy up to the given limit', () => {
    const { container } = renderComponent(
      <BuyBricks plan={makePlan({ totalBuys: 36, completedBuys: 20 })} maxBricks={36} />,
    );

    expect(container.firstElementChild?.children).toHaveLength(36);
  });

  it('renders a filled bar above the default limit', () => {
    const { container } = renderComponent(
      <BuyBricks plan={makePlan({ totalBuys: 36, completedBuys: 18 })} />,
    );
    const bars = container.firstElementChild?.children;

    expect(bars).toHaveLength(1);
    expect((bars?.[0] as HTMLElement).style.width).toBe('50%');
  });

  it('renders a filled bar for long plans', () => {
    const { container } = renderComponent(
      <BuyBricks plan={makePlan({ totalBuys: 60, completedBuys: 36 })} />,
    );
    const bars = container.firstElementChild?.children;

    expect(bars).toHaveLength(1);
    expect((bars?.[0] as HTMLElement).style.width).toBe('60%');
  });
});
