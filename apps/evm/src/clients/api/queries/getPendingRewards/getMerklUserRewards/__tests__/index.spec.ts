import config from 'config';
import type { Mock } from 'vitest';

import fakeAddress from '__mocks__/models/address';
import { ChainId } from 'types';
import { restService } from 'utilities';

import { BASE_MERKL_API_URL, getMerklUserRewards } from '..';

vi.mock('utilities/restService');

describe('getMerklUserRewards', () => {
  beforeEach(() => {
    (restService as Mock).mockImplementation(async () => ({ data: [] }));
  });

  afterEach(() => {
    config.environment = 'ci';
  });

  it('requests test campaign rewards outside of production', async () => {
    config.environment = 'preview';

    await getMerklUserRewards({
      chainId: ChainId.BSC_MAINNET,
      accountAddress: fakeAddress,
      merklCampaigns: {},
    });

    expect(restService).toHaveBeenCalledWith({
      baseUrl: BASE_MERKL_API_URL,
      endpoint: `users/${fakeAddress}/rewards`,
      method: 'GET',
      params: {
        chainId: ChainId.BSC_MAINNET,
        test: true,
      },
    });
  });

  it('only requests live campaign rewards in production', async () => {
    config.environment = 'production';

    await getMerklUserRewards({
      chainId: ChainId.BSC_MAINNET,
      accountAddress: fakeAddress,
      merklCampaigns: {},
    });

    expect(restService).toHaveBeenCalledWith({
      baseUrl: BASE_MERKL_API_URL,
      endpoint: `users/${fakeAddress}/rewards`,
      method: 'GET',
      params: {
        chainId: ChainId.BSC_MAINNET,
      },
    });
  });
});
