import type { Mock } from 'vitest';

import { ChainId } from 'types';
import { restService } from 'utilities';
import { type GetRiskDashboardStablecoinRatesResponse, getRiskDashboardStablecoinRates } from '..';

vi.mock('utilities/restService');

const fakeResponse: GetRiskDashboardStablecoinRatesResponse = {
  chainId: '56',
  kind: 'day',
  series: [
    {
      blockNumber: '69000000',
      blockTimestamp: '2026-11-30T00:00:00.000Z',
      supplyRatePerBlockMantissa: '9512937595',
      borrowRatePerBlockMantissa: '15854895991',
      supplyApy: 2.03,
      borrowApy: 3.39,
      totalSupplyUsdCents: '90000000000',
      totalBorrowsUsdCents: '60000000000',
      byAsset: [
        {
          marketAddress: '0xfD5840Cd36d94D7229439859C0112a4185BC0255',
          underlyingAddress: '0x55d398326f99059fF775485246999027B3197955',
          supplyUsdCents: '45000000000',
          borrowsUsdCents: '30000000000',
          supplyShare: 0.5,
          borrowShare: 0.5,
        },
      ],
    },
  ],
};

describe('getRiskDashboardStablecoinRates', () => {
  it('calls the stablecoin rates endpoint and returns the payload', async () => {
    (restService as Mock).mockResolvedValue({ data: fakeResponse });

    const response = await getRiskDashboardStablecoinRates({ chainId: ChainId.BSC_MAINNET });

    expect(restService).toHaveBeenCalledWith({
      endpoint: '/risk-dashboard/stablecoin-rates',
      method: 'GET',
      params: { chainId: ChainId.BSC_MAINNET },
    });
    expect(response).toEqual(fakeResponse);
  });
});
