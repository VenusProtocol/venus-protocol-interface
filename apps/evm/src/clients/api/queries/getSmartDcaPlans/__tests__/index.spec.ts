import { tokens } from '@venusprotocol/chains';

import { ChainId } from 'types';

import { getSmartDcaPlans } from '..';
import { getSmartDcaPairs } from '../../getSmartDcaPairs';

describe('getSmartDcaPlans', () => {
  it('formats the mocked API response into domain plans', async () => {
    const { pairs, config } = await getSmartDcaPairs({ tokens: tokens[ChainId.BSC_TESTNET] });
    const { plans, summary } = await getSmartDcaPlans({ pairs });

    expect(config.minBuys).toBe(2);
    expect(config.maxBuys).toBe(60);
    expect(pairs.length).toBeGreaterThan(0);
    expect(plans.length).toBeGreaterThan(0);
    expect(summary.depositedCents?.toFixed()).toBe('2900000');

    const [plan] = plans;

    expect(pairs).toContain(plan.pair);
    expect(plan.completedBuys + plan.buysLeft).toBe(plan.totalBuys);
    expect(plan.avgCostTokens?.toFixed(2)).toBe(
      plan.totalSpentTokens.dividedBy(plan.totalBoughtTokens).toFixed(2),
    );
  });
});
