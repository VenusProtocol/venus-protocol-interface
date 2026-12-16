import { tokens } from '@venusprotocol/chains';
import type { Mock } from 'vitest';

import fakeAccountAddress from '__mocks__/models/address';
import { smartDcaPairsResponse, smartDcaPlansResponse } from '__mocks__/models/smartDca';
import { ChainId } from 'types';
import { restService } from 'utilities/restService';

import { getSmartDcaPlans } from '..';
import { getSmartDcaPairs } from '../../getSmartDcaPairs';

vi.mock('utilities/restService');

describe('getSmartDcaPlans', () => {
  it('fetches pairs and plans and formats them', async () => {
    (restService as Mock)
      .mockImplementationOnce(async () => ({ status: 200, data: smartDcaPairsResponse }))
      .mockImplementationOnce(async () => ({ status: 200, data: smartDcaPlansResponse }));

    const { pairs, config } = await getSmartDcaPairs({
      chainId: ChainId.BSC_TESTNET,
      tokens: tokens[ChainId.BSC_TESTNET],
    });
    const { plans, summary } = await getSmartDcaPlans({
      chainId: ChainId.BSC_TESTNET,
      accountAddress: fakeAccountAddress,
      pairs,
    });

    expect((restService as Mock).mock.calls[0][0]).toMatchObject({
      endpoint: '/smart-dca/pairs',
      params: { chainId: ChainId.BSC_TESTNET },
    });
    expect((restService as Mock).mock.calls[1][0]).toMatchObject({
      endpoint: `/account/${fakeAccountAddress}/smart-dca/plans`,
    });
    expect(config.minBuys).toBe(2);
    expect(config.maxBuys).toBe(60);
    expect(plans.length).toBeGreaterThan(0);
    expect(summary.depositedCents?.toFixed()).toBe('2900000');

    const [plan] = plans;

    expect(pairs).toContain(plan.pair);
    expect(plan.completedBuys + plan.buysLeft).toBe(plan.totalBuys);
  });

  it('throws when the API returns an error', async () => {
    (restService as Mock).mockImplementationOnce(async () => ({
      status: 500,
      data: { error: 'Internal error' },
    }));

    await expect(
      getSmartDcaPlans({
        chainId: ChainId.BSC_TESTNET,
        accountAddress: fakeAccountAddress,
        pairs: [],
      }),
    ).rejects.toThrow();
  });
});
