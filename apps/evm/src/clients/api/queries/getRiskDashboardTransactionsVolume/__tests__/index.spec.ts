import type { Mock } from 'vitest';

import { ChainId } from 'types';
import { restService } from 'utilities';
import {
  type GetRiskDashboardTransactionsVolumeResponse,
  getRiskDashboardTransactionsVolume,
} from '..';

vi.mock('utilities/restService');

const fakeResponse: GetRiskDashboardTransactionsVolumeResponse = {
  chainId: '56',
  days: 7,
  totalUsdCents: '1250000000',
  series: [
    {
      day: '2026-11-29',
      mintUsdCents: '500000000',
      redeemUsdCents: '300000000',
      borrowUsdCents: '250000000',
      repayUsdCents: '180000000',
      liquidateUsdCents: '20000000',
      totalUsdCents: '1250000000',
      byMarket: [
        {
          marketAddress: '0xfD5840Cd36d94D7229439859C0112a4185BC0255',
          mintUsdCents: '500000000',
          redeemUsdCents: '300000000',
          borrowUsdCents: '250000000',
          repayUsdCents: '180000000',
          liquidateUsdCents: '20000000',
          totalUsdCents: '1250000000',
        },
      ],
    },
  ],
};

describe('getRiskDashboardTransactionsVolume', () => {
  it('calls the transactions volume endpoint with the days param and returns the payload', async () => {
    (restService as Mock).mockResolvedValue({ data: fakeResponse });

    const response = await getRiskDashboardTransactionsVolume({
      chainId: ChainId.BSC_MAINNET,
      days: 7,
    });

    expect(restService).toHaveBeenCalledWith({
      endpoint: '/risk-dashboard/transactions-volume',
      method: 'GET',
      params: { chainId: ChainId.BSC_MAINNET, days: 7 },
    });
    expect(response).toEqual(fakeResponse);
  });
});
