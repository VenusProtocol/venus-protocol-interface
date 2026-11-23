import type { Mock } from 'vitest';

import { ChainId } from 'types';
import { restService } from 'utilities';
import {
  type GetRiskDashboardLiquidationsDistributionResponse,
  getRiskDashboardLiquidationsDistribution,
} from '..';

vi.mock('utilities/restService');

const fakeResponse: GetRiskDashboardLiquidationsDistributionResponse = {
  chainId: '56',
  days: 30,
  by: 'collateral',
  rows: [
    {
      marketAddress: '0xA07c5b74C9B40447a954e1466938b865b6BBea36',
      count: '8',
      valueUsdCents: '3150000',
    },
  ],
};

describe('getRiskDashboardLiquidationsDistribution', () => {
  it('calls the liquidations distribution endpoint with the days and axis params and returns the payload', async () => {
    (restService as Mock).mockResolvedValue({ data: fakeResponse });

    const response = await getRiskDashboardLiquidationsDistribution({
      chainId: ChainId.BSC_MAINNET,
      days: 30,
      by: 'collateral',
    });

    expect(restService).toHaveBeenCalledWith({
      endpoint: '/risk-dashboard/liquidations-distribution',
      method: 'GET',
      params: { chainId: ChainId.BSC_MAINNET, days: 30, by: 'collateral' },
    });
    expect(response).toEqual(fakeResponse);
  });
});
