import type { Mock } from 'vitest';

import { ChainId } from 'types';
import { restService } from 'utilities';
import {
  type GetRiskDashboardMarketAggregatesResponse,
  getRiskDashboardMarketAggregates,
} from '..';

vi.mock('utilities/restService');

const fakeResponse: GetRiskDashboardMarketAggregatesResponse = {
  chainId: '56',
  asOf: { blockNumber: '69000000', blockTimestamp: '2026-11-30T00:00:00.000Z' },
  totalSupplyUsdCents: '210000000000',
  totalBorrowsUsdCents: '84000000000',
  liquidityUsdCents: '126000000000',
  utilization: 0.4,
};

describe('getRiskDashboardMarketAggregates', () => {
  it('calls the market aggregates endpoint and returns the payload', async () => {
    (restService as Mock).mockResolvedValue({ data: fakeResponse });

    const response = await getRiskDashboardMarketAggregates({ chainId: ChainId.BSC_MAINNET });

    expect(restService).toHaveBeenCalledWith({
      endpoint: '/risk-dashboard/market-aggregates',
      method: 'GET',
      params: { chainId: ChainId.BSC_MAINNET },
    });
    expect(response).toEqual(fakeResponse);
  });
});
