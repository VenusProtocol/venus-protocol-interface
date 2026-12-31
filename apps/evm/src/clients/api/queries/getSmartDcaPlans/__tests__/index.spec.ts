import type { Mock } from 'vitest';

import fakeAccountAddress from '__mocks__/models/address';
import { smartDcaPlansResponse } from '__mocks__/models/smartDca';
import { ChainId } from 'types';
import { restService } from 'utilities/restService';

import { getSmartDcaPlans } from '..';

vi.mock('utilities/restService');

describe('getSmartDcaPlans', () => {
  it('fetches the plans of the account', async () => {
    (restService as Mock).mockImplementationOnce(async () => ({
      status: 200,
      data: smartDcaPlansResponse,
    }));

    const response = await getSmartDcaPlans({
      chainId: ChainId.BSC_TESTNET,
      accountAddress: fakeAccountAddress,
    });

    expect((restService as Mock).mock.calls[0][0]).toMatchObject({
      endpoint: `/account/${fakeAccountAddress}/smart-dca/plans`,
      params: { chainId: ChainId.BSC_TESTNET },
    });
    expect(response).toEqual(smartDcaPlansResponse);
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
      }),
    ).rejects.toThrow();
  });
});
