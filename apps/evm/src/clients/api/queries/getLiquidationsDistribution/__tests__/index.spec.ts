import type { Mock } from 'vitest';

import { ChainId } from 'types';
import { restService } from 'utilities';
import { getAddress } from 'viem';
import { getLiquidationsDistribution } from '..';

vi.mock('utilities/restService');

const MARKET_ADDRESS = 'fd5840cd36d94d7229439859c0112a4185bc0255';

describe('getLiquidationsDistribution', () => {
  it('calls the distribution endpoint and returns checksummed market addresses', async () => {
    (restService as Mock).mockResolvedValue({
      data: {
        chainId: '56',
        by: 'debt',
        distribution: [{ marketAddress: MARKET_ADDRESS, count: '762', valueUsdCents: '482988392' }],
      },
    });

    const response = await getLiquidationsDistribution({
      chainId: ChainId.BSC_MAINNET,
      by: 'debt',
      fromMs: 1_000,
    });

    expect(restService).toHaveBeenCalledWith({
      endpoint: '/liquidations/distribution',
      method: 'GET',
      params: { chainId: ChainId.BSC_MAINNET, by: 'debt', fromMs: 1_000 },
    });
    expect(response).toEqual({
      by: 'debt',
      rows: [
        {
          marketAddress: getAddress(`0x${MARKET_ADDRESS}`),
          count: '762',
          valueUsdCents: '482988392',
        },
      ],
    });
  });
});
