import BigNumber from 'bignumber.js';

import type { SmartDcaPlan } from 'types';

import { groupSmartDcaPlansByAsset } from '..';

const btcb = { address: '0xb', symbol: 'BTCB' };
const usdt = { address: '0x1', symbol: 'USDT' };
const usdc = { address: '0x2', symbol: 'USDC' };

const makePlan = (overrides: Partial<SmartDcaPlan>): SmartDcaPlan =>
  ({
    status: 'active',
    isInCurrentRound: true,
    holdingTokens: new BigNumber(1),
    holdingCents: new BigNumber(100),
    waitingCents: new BigNumber(1000),
    earnedCents: new BigNumber(10),
    nextBuyCents: new BigNumber(50),
    nextBuyDate: new Date(2000),
    totalSpentTokens: new BigNumber(10),
    totalBoughtTokens: new BigNumber(1),
    pair: {
      assetToken: btcb,
      stableToken: usdt,
      isLocked: false,
      stablePriceCents: new BigNumber(100),
      stableApyPercentage: new BigNumber(4),
    },
    ...overrides,
  }) as SmartDcaPlan;

describe('groupSmartDcaPlansByAsset', () => {
  it('sums the plans of one asset and weights the waiting APY', () => {
    const [group] = groupSmartDcaPlansByAsset([
      makePlan({}),
      makePlan({
        waitingCents: new BigNumber(3000),
        pair: {
          ...makePlan({}).pair,
          stableToken: usdc,
          stableApyPercentage: new BigNumber(8),
        } as SmartDcaPlan['pair'],
      }),
    ]);

    expect(group.plans).toHaveLength(2);
    expect(group.stableTokens).toHaveLength(2);
    expect(group.waitingCents?.toFixed()).toBe('4000');
    expect(group.waitingApyPercentage?.toFixed()).toBe('7');
    expect(group.avgCostCents?.toFixed()).toBe('1000');
    expect(group.nextBuyCents?.toFixed()).toBe('100');
  });

  it('shows the stablecoin APY when the group uses one stablecoin and nothing is waiting', () => {
    const [group] = groupSmartDcaPlansByAsset([
      makePlan({ status: 'matured', waitingCents: new BigNumber(0) }),
      makePlan({ status: 'matured', waitingCents: new BigNumber(0) }),
    ]);

    expect(group.waitingApyPercentage?.toFixed()).toBe('4');
  });

  it('shows no waiting APY when a mixed group has nothing waiting', () => {
    const [group] = groupSmartDcaPlansByAsset([
      makePlan({ waitingCents: new BigNumber(0) }),
      makePlan({
        waitingCents: new BigNumber(0),
        pair: { ...makePlan({}).pair, stableToken: usdc } as SmartDcaPlan['pair'],
      }),
    ]);

    expect(group.waitingApyPercentage).toBeUndefined();
  });

  it('shows no waiting APY when a mixed group has an unknown waiting amount', () => {
    const [group] = groupSmartDcaPlansByAsset([
      makePlan({}),
      makePlan({
        waitingCents: undefined,
        pair: { ...makePlan({}).pair, stableToken: usdc } as SmartDcaPlan['pair'],
      }),
    ]);

    expect(group.waitingApyPercentage).toBeUndefined();
  });

  it('leaves the dollar values unknown when a plan has no price', () => {
    const [group] = groupSmartDcaPlansByAsset([
      makePlan({}),
      makePlan({
        holdingCents: undefined,
        waitingCents: undefined,
        earnedCents: undefined,
        nextBuyCents: undefined,
        pair: { ...makePlan({}).pair, stablePriceCents: undefined } as SmartDcaPlan['pair'],
      }),
    ]);

    expect(group.holdingCents).toBeUndefined();
    expect(group.waitingCents).toBeUndefined();
    expect(group.earnedCents).toBeUndefined();
    expect(group.nextBuyCents).toBeUndefined();
    expect(group.avgCostCents).toBeUndefined();
    expect(group.holdingTokens.toFixed()).toBe('2');
  });

  it('marks a group completed when every plan matured', () => {
    const [group] = groupSmartDcaPlansByAsset([makePlan({ status: 'matured' })]);

    expect(group.isCompleted).toBe(true);
    expect(group.nextBuyDate).toBe(undefined);
  });
});
