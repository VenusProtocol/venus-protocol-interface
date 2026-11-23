import type { Mock } from 'vitest';

import { ChainId } from 'types';
import { restService } from 'utilities';
import { fetchRiskDashboard } from '..';

vi.mock('utilities/restService');

const fakePayload = { chainId: '56', days: 7 };

describe('fetchRiskDashboard', () => {
  it('calls the endpoint with the chain ID merged into the params and returns the payload', async () => {
    (restService as Mock).mockResolvedValue({ data: fakePayload });

    const response = await fetchRiskDashboard({
      endpoint: '/risk-dashboard/liquidations-summary',
      chainId: ChainId.BSC_MAINNET,
      params: { days: 7 },
    });

    expect(restService).toHaveBeenCalledWith({
      endpoint: '/risk-dashboard/liquidations-summary',
      method: 'GET',
      params: { chainId: ChainId.BSC_MAINNET, days: 7 },
    });
    expect(response).toEqual(fakePayload);
  });

  it('throws when the payload contains an error', async () => {
    (restService as Mock).mockResolvedValue({ data: { error: 'Some error' } });

    await expect(
      fetchRiskDashboard({ endpoint: '/risk-dashboard/emode-pools', chainId: ChainId.BSC_MAINNET }),
    ).rejects.toMatchObject({
      type: 'unexpected',
      code: 'somethingWentWrong',
      data: { exception: 'Some error' },
    });
  });

  it('throws when the payload is empty', async () => {
    (restService as Mock).mockResolvedValue({ data: undefined });

    await expect(
      fetchRiskDashboard({ endpoint: '/risk-dashboard/emode-pools', chainId: ChainId.BSC_MAINNET }),
    ).rejects.toMatchObject({ type: 'unexpected', code: 'somethingWentWrong' });
  });

  it('throws when the payload has no chain ID', async () => {
    (restService as Mock).mockResolvedValue({ data: { result: null, data: null } });

    await expect(
      fetchRiskDashboard({
        endpoint: '/risk-dashboard/wallet-aggregates',
        chainId: ChainId.BSC_MAINNET,
      }),
    ).rejects.toMatchObject({ type: 'unexpected', code: 'somethingWentWrong' });
  });
});
