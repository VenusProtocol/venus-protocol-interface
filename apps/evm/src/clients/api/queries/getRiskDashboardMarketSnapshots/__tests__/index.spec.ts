import type { Mock } from 'vitest';

import { ChainId } from 'types';
import { restService } from 'utilities';
import { type GetRiskDashboardMarketSnapshotsResponse, getRiskDashboardMarketSnapshots } from '..';

vi.mock('utilities/restService');

const fakeResponse: GetRiskDashboardMarketSnapshotsResponse = {
  chainId: '56',
  kind: 'week',
  series: [
    {
      blockNumber: '69000000',
      blockTimestamp: '2026-11-30T00:00:00.000Z',
      totalSupplyUsdCents: '210000000000',
      totalBorrowsUsdCents: '84000000000',
      totalLiquidityUsdCents: '126000000000',
      byMarket: [
        {
          marketAddress: '0xfD5840Cd36d94D7229439859C0112a4185BC0255',
          supplyUsdCents: '45000000000',
          borrowsUsdCents: '30000000000',
          liquidityUsdCents: '15000000000',
          isLiquidityHubShareMarket: false,
        },
      ],
    },
  ],
};

describe('getRiskDashboardMarketSnapshots', () => {
  it('calls the market snapshots endpoint with the kind param and returns the payload', async () => {
    (restService as Mock).mockResolvedValue({ data: fakeResponse });

    const response = await getRiskDashboardMarketSnapshots({
      chainId: ChainId.BSC_MAINNET,
      kind: 'week',
    });

    expect(restService).toHaveBeenCalledWith({
      endpoint: '/risk-dashboard/market-snapshots',
      method: 'GET',
      params: { chainId: ChainId.BSC_MAINNET, kind: 'week' },
    });
    expect(response).toEqual(fakeResponse);
  });
});
