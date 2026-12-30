import { busd, xvs } from '__mocks__/models/tokens';
import type { SmartDcaPlan } from 'types';

import { getSmartDcaPlanAnalyticContext } from '..';

const plan = {
  planId: '411',
  status: 'active',
  completedBuys: 2,
  totalBuys: 6,
  pair: { assetToken: xvs, stableToken: busd, isPaused: false, isLocked: true },
} as SmartDcaPlan;

describe('getSmartDcaPlanAnalyticContext', () => {
  it('describes the plan for analytics', () => {
    expect(getSmartDcaPlanAnalyticContext({ plan, isPaused: false })).toEqual({
      planId: '411',
      assetSymbol: xvs.symbol,
      stablecoinSymbol: busd.symbol,
      planState: 'active',
      period: 'lock',
      buysCompleted: 2,
      totalBuys: 6,
    });
  });

  it('reports the paused period when the contract is paused', () => {
    expect(getSmartDcaPlanAnalyticContext({ plan, isPaused: true }).period).toBe('paused');
  });
});
