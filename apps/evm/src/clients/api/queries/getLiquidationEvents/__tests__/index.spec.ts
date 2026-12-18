import type { Mock } from 'vitest';

import { ChainId } from 'types';
import { restService } from 'utilities';
import { getAddress } from 'viem';
import { getLiquidationEvents } from '..';

vi.mock('utilities/restService');

const event = {
  txHash: '8e49086e4d8420a042381e2a39e1a0e8c1b0d7d1d6c9b2e0c4f6a8d2e9b7c5a1',
  logIndex: 48,
  blockNumber: '136405017',
  blockTimestamp: '2026-11-29T10:17:25.000Z',
  debtMarketAddress: 'fd5840cd36d94d7229439859c0112a4185bc0255',
  collateralMarketAddress: 'f508fcd89b8bd15579dc79a6827cb4686a3592c8',
  borrowerAddress: '953a9db799c5066b3e98e1f4c1d4f8c7e2a6b9d0',
  liquidatorAddress: '0870793286aada55d39ce7f82fb2766e8004cf43',
  repayAmountMantissa: '110083314482699158159',
  seizeTokensMantissa: '35738205460',
  repayAmountUsdCents: '1099820',
  collateralSeizedUsdCents: '1209802',
};

describe('getLiquidationEvents', () => {
  it('calls the liquidations endpoint and returns prefixed hashes and checksummed addresses', async () => {
    (restService as Mock).mockResolvedValue({
      data: { chainId: '56', page: 2, limit: 10, count: '96576', events: [event] },
    });

    const response = await getLiquidationEvents({
      chainId: ChainId.BSC_MAINNET,
      page: 2,
      limit: 10,
      fromMs: 1_000,
    });

    expect(restService).toHaveBeenCalledWith({
      endpoint: '/liquidations',
      method: 'GET',
      params: { chainId: ChainId.BSC_MAINNET, page: 2, limit: 10, fromMs: 1_000 },
    });
    expect(response.count).toBe(96576);
    expect(response.events[0]).toEqual({
      ...event,
      txHash: `0x${event.txHash}`,
      debtMarketAddress: getAddress(`0x${event.debtMarketAddress}`),
      collateralMarketAddress: getAddress(`0x${event.collateralMarketAddress}`),
      borrowerAddress: getAddress(`0x${event.borrowerAddress}`),
      liquidatorAddress: getAddress(`0x${event.liquidatorAddress}`),
    });
  });
});
