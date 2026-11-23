import type { Mock } from 'vitest';

import { ChainId } from 'types';
import { restService } from 'utilities';
import {
  type GetRiskDashboardLiquidationsSummaryResponse,
  getRiskDashboardLiquidationsSummary,
} from '..';

vi.mock('utilities/restService');

const fakeResponse: GetRiskDashboardLiquidationsSummaryResponse = {
  chainId: '56',
  days: 7,
  count: '42',
  debtRepaidUsdCents: '15800000',
  collateralSeizedUsdCents: '17100000',
  bonusUsdCents: '1300000',
  activeLiquidators: '6',
  uniqueBorrowers: '35',
};

describe('getRiskDashboardLiquidationsSummary', () => {
  it('calls the liquidations summary endpoint with the days param and returns the payload', async () => {
    (restService as Mock).mockResolvedValue({ data: fakeResponse });

    const response = await getRiskDashboardLiquidationsSummary({
      chainId: ChainId.BSC_MAINNET,
      days: 7,
    });

    expect(restService).toHaveBeenCalledWith({
      endpoint: '/risk-dashboard/liquidations-summary',
      method: 'GET',
      params: { chainId: ChainId.BSC_MAINNET, days: 7 },
    });
    expect(response).toEqual(fakeResponse);
  });
});
