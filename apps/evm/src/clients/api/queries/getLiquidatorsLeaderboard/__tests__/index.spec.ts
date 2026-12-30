import type { Mock } from 'vitest';

import { ChainId } from 'types';
import { restService } from 'utilities';
import { getAddress } from 'viem';
import { getLiquidatorsLeaderboard } from '..';

vi.mock('utilities/restService');

const row = {
  liquidatorAddress: '0870793286aada55d39ce7f82fb2766e8004cf43',
  liquidationCount: '47125',
  debtRepaidUsdCents: '58153483088',
  collateralSeizedUsdCents: '68426162619',
  bonusUsdCents: '10272679531',
};

describe('getLiquidatorsLeaderboard', () => {
  it('calls the leaderboard endpoint and returns checksummed liquidator addresses', async () => {
    (restService as Mock).mockResolvedValue({
      data: { chainId: '56', page: 1, limit: 10, leaderboard: [row] },
    });

    const response = await getLiquidatorsLeaderboard({
      chainId: ChainId.BSC_MAINNET,
      limit: 10,
    });

    expect(restService).toHaveBeenCalledWith({
      endpoint: '/liquidators/leaderboard',
      method: 'GET',
      params: { chainId: ChainId.BSC_MAINNET, limit: 10, fromMs: undefined },
    });
    expect(response).toEqual([
      { ...row, liquidatorAddress: getAddress(`0x${row.liquidatorAddress}`) },
    ]);
  });
});
