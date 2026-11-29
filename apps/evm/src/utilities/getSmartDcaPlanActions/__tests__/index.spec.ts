import BigNumber from 'bignumber.js';

import type { SmartDcaPlan } from 'types';

import { getSmartDcaPlanActions } from '..';

const makePlan = (overrides: Partial<SmartDcaPlan> & { isLocked?: boolean }): SmartDcaPlan => {
  const { isLocked = false, ...planOverrides } = overrides;

  return {
    status: 'active',
    isInCurrentRound: true,
    holdingTokens: new BigNumber(1),
    pair: { isLocked },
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
});
