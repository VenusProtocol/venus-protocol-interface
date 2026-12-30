import type { Mock } from 'vitest';

import { ChainId } from 'types';
import { restService } from 'utilities';
import { type GetLiquidationsSummaryResponse, getLiquidationsSummary } from '..';

vi.mock('utilities/restService');

const fakeResponse: GetLiquidationsSummaryResponse = {
  chainId: '56',
  count: '42',
  debtRepaidUsdCents: '15800000',
  collateralSeizedUsdCents: '17100000',
  bonusUsdCents: '1300000',
  activeLiquidators: '6',
  uniqueBorrowers: '35',
};

describe('getLiquidationsSummary', () => {
  it('calls the liquidations summary endpoint with the start time', async () => {
    (restService as Mock).mockResolvedValue({ data: fakeResponse });

    const response = await getLiquidationsSummary({
      chainId: ChainId.BSC_MAINNET,
      fromMs: 1_000,
    });

    expect(restService).toHaveBeenCalledWith({
      endpoint: '/liquidations/summary',
      method: 'GET',
      params: { chainId: ChainId.BSC_MAINNET, fromMs: 1_000 },
    });
    expect(response).toEqual(fakeResponse);
  });

  it('sends no start time for the whole history', async () => {
    (restService as Mock).mockResolvedValue({ data: fakeResponse });

    await getLiquidationsSummary({ chainId: ChainId.BSC_MAINNET });

    expect(restService).toHaveBeenCalledWith({
      endpoint: '/liquidations/summary',
      method: 'GET',
      params: { chainId: ChainId.BSC_MAINNET, fromMs: undefined },
    });
  });
});
