import type { Address } from 'viem';
import type { Mock } from 'vitest';

import fakeAccountAddress from '__mocks__/models/address';
import { ChainId } from 'types';
import { restService } from 'utilities/restService';

import { getSmartDcaPlan } from '..';

vi.mock('utilities/restService');

const input = {
  chainId: ChainId.BSC_TESTNET,
  accountAddress: fakeAccountAddress as Address,
  planId: '1',
  pairs: [],
};

describe('getSmartDcaPlan', () => {
  it('returns no plan when the plan has ended', async () => {
    (restService as Mock).mockImplementationOnce(async () => ({
      status: 404,
      data: { error: 'Plan not found' },
    }));

    await expect(getSmartDcaPlan(input)).resolves.toEqual({ plan: undefined });
    expect((restService as Mock).mock.calls[0][0]).toMatchObject({
      endpoint: `/account/${fakeAccountAddress}/smart-dca/plans/1`,
    });
  });

  it('throws when the API returns another error', async () => {
    (restService as Mock).mockImplementationOnce(async () => ({
      status: 500,
      data: { error: 'Internal error' },
    }));

    await expect(getSmartDcaPlan(input)).rejects.toThrow();
  });
});
