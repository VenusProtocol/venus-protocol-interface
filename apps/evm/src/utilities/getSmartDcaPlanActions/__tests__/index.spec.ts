import BigNumber from 'bignumber.js';

import type { SmartDcaPlan } from 'types';

import { getSmartDcaPlanActions } from '..';

const ROUND_LOCK_DATE = new Date('2026-12-02T04:30:00Z');

const makePlan = (
  overrides: Partial<SmartDcaPlan> & {
    isLocked?: boolean;
    isEnabled?: boolean;
    isPairPaused?: boolean;
  },
): SmartDcaPlan => {
  const { isLocked = false, isEnabled = true, isPairPaused = false, ...planOverrides } = overrides;

  return {
    status: 'active',
    isInCurrentRound: true,
    holdingTokens: new BigNumber(1),
    pair: { isEnabled, isPaused: isPairPaused, isLocked, nextBuyDate: ROUND_LOCK_DATE },
    ...planOverrides,
  } as SmartDcaPlan;
};

describe('getSmartDcaPlanActions', () => {
  it('allows every action of an active plan in the Open period', () => {
    expect(getSmartDcaPlanActions({ plan: makePlan({}), isPaused: false })).toMatchObject({
      canTopUp: true,
      canCancel: true,
      canWithdraw: true,
      canClaim: false,
    });
  });

  it('locks top up and cancel for a plan in this buy, keeping withdraw', () => {
    expect(
      getSmartDcaPlanActions({ plan: makePlan({ isLocked: true }), isPaused: false }),
    ).toMatchObject({ canTopUp: false, canCancel: false, canWithdraw: true, isInThisBuy: true });
  });

  it('keeps top up and cancel for a plan created during Lock', () => {
    expect(
      getSmartDcaPlanActions({
        plan: makePlan({
          isLocked: true,
          isInCurrentRound: false,
          holdingTokens: new BigNumber(0),
        }),
        isPaused: false,
      }),
    ).toMatchObject({ canTopUp: true, canCancel: true, canWithdraw: false, isNotInThisBuy: true });
  });

  it('does not mark a plan that just bought in this buy as outside it', () => {
    expect(
      getSmartDcaPlanActions({
        plan: makePlan({
          isLocked: true,
          isInCurrentRound: false,
          lastBuyDate: new Date(ROUND_LOCK_DATE.getTime() + 24000),
        }),
        isPaused: false,
      }),
    ).toMatchObject({ canTopUp: true, canCancel: true, isNotInThisBuy: false });
  });

  it('offers only claim for a matured plan', () => {
    expect(
      getSmartDcaPlanActions({ plan: makePlan({ status: 'matured' }), isPaused: false }),
    ).toMatchObject({ canTopUp: false, canCancel: false, canWithdraw: false, canClaim: true });
  });

  it('blocks everything during an emergency pause', () => {
    expect(
      getSmartDcaPlanActions({ plan: makePlan({ status: 'matured' }), isPaused: true }),
    ).toMatchObject({ canTopUp: false, canCancel: false, canWithdraw: false, canClaim: false });
  });

  it('stops top ups on a disabled pair but keeps cancel and withdraw', () => {
    expect(
      getSmartDcaPlanActions({ plan: makePlan({ isEnabled: false }), isPaused: false }),
    ).toMatchObject({
      canTopUp: false,
      canCancel: true,
      canWithdraw: true,
      isPairDisabled: true,
    });
  });

  it('stops top ups on a paused pair but keeps cancel and withdraw', () => {
    expect(
      getSmartDcaPlanActions({ plan: makePlan({ isPairPaused: true }), isPaused: false }),
    ).toMatchObject({
      canTopUp: false,
      canCancel: true,
      canWithdraw: true,
      isPairPaused: true,
    });
  });
});
