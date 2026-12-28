import type { Mock } from 'vitest';

import apiPoolsResponse from '__mocks__/api/pools.json';
import { queryClient } from 'clients/api/queryClient';
import { ChainId } from 'types';
import { restService } from 'utilities/restService';
import { getApiPools } from '..';

vi.unmock('clients/api/queryClient');
vi.mock('utilities/restService');

describe('getApiPools', () => {
  beforeEach(() => {
    queryClient.clear();

    (restService as Mock).mockImplementation(async () => ({
      status: 200,
      data: apiPoolsResponse,
    }));
  });

  it('sends a single request when called concurrently', async () => {
    const [firstResult, secondResult] = await Promise.all([
      getApiPools({ chainId: ChainId.BSC_TESTNET }),
      getApiPools({ chainId: ChainId.BSC_TESTNET, staleTimeMs: 15000 }),
    ]);

    expect(restService).toHaveBeenCalledTimes(1);
    expect(secondResult).toEqual(firstResult);
  });

  it('reuses the last response while it is younger than the stale time', async () => {
    await getApiPools({ chainId: ChainId.BSC_TESTNET });
    await getApiPools({ chainId: ChainId.BSC_TESTNET, staleTimeMs: 15000 });

    expect(restService).toHaveBeenCalledTimes(1);
  });

  it('sends a new request on each call by default', async () => {
    await getApiPools({ chainId: ChainId.BSC_TESTNET });
    await getApiPools({ chainId: ChainId.BSC_TESTNET });

    expect(restService).toHaveBeenCalledTimes(2);
  });

  it('does not share responses between chains', async () => {
    await getApiPools({ chainId: ChainId.BSC_TESTNET, staleTimeMs: 15000 });
    await getApiPools({ chainId: ChainId.SEPOLIA, staleTimeMs: 15000 });

    expect(restService).toHaveBeenCalledTimes(2);
  });

  it('sends a new request after a failed one', async () => {
    (restService as Mock).mockResolvedValueOnce({ status: 503, data: undefined });

    await expect(
      getApiPools({ chainId: ChainId.BSC_TESTNET, staleTimeMs: 15000 }),
    ).rejects.toMatchObject({ code: 'somethingWentWrong' });

    await getApiPools({ chainId: ChainId.BSC_TESTNET, staleTimeMs: 15000 });

    expect(restService).toHaveBeenCalledTimes(2);
  });
});
