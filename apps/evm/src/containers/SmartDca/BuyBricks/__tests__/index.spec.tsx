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

  it('renders one brick per buy up to 36 buys with room for every brick', () => {
    const { container } = renderComponent(
      <BuyBricks plan={makePlan({ totalBuys: 36, completedBuys: 20 })} />,
    );
    const bricks = container.firstElementChild as HTMLElement;

    expect(bricks.children).toHaveLength(36);
    expect(bricks.style.minWidth).toBe('71px');
  });

  it('renders a filled bar for long plans', () => {
    const { container } = renderComponent(
      <BuyBricks plan={makePlan({ totalBuys: 60, completedBuys: 36 })} />,
    );
    const fill = container.firstElementChild?.firstElementChild?.firstElementChild as HTMLElement;

    expect(container.firstElementChild?.children).toHaveLength(1);
    expect(fill.style.width).toBe('60%');
  });

  it('renders a filled bar in the detailed view for long plans', () => {
    const { container } = renderComponent(
      <BuyBricks plan={makePlan({ totalBuys: 60, completedBuys: 38 })} variant="detailed" />,
    );
    const fill = container.firstElementChild?.firstElementChild?.firstElementChild as HTMLElement;

    expect(fill.style.width).toBe(`${(38 / 60) * 100}%`);
  });
});
