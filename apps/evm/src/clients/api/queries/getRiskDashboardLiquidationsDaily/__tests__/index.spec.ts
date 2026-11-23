import type { Mock } from 'vitest';

import { ChainId } from 'types';
import { restService } from 'utilities';
import {
  type GetRiskDashboardLiquidationsDailyResponse,
  getRiskDashboardLiquidationsDaily,
} from '..';

vi.mock('utilities/restService');

const fakeResponse: GetRiskDashboardLiquidationsDailyResponse = {
  chainId: '56',
  days: 30,
  series: [
    {
      day: '2026-11-29',
      count: '12',
      debtRepaidUsdCents: '4520000',
      collateralSeizedUsdCents: '4880000',
      activeLiquidators: '3',
    },
  ],
};

describe('getRiskDashboardLiquidationsDaily', () => {
  it('calls the daily liquidations endpoint with the days param and returns the payload', async () => {
    (restService as Mock).mockResolvedValue({ data: fakeResponse });

    const response = await getRiskDashboardLiquidationsDaily({
      chainId: ChainId.BSC_MAINNET,
      days: 30,
    });

    expect(restService).toHaveBeenCalledWith({
      endpoint: '/risk-dashboard/liquidations-daily',
      method: 'GET',
      params: { chainId: ChainId.BSC_MAINNET, days: 30 },
    });
    expect(response).toEqual(fakeResponse);
  });
});
