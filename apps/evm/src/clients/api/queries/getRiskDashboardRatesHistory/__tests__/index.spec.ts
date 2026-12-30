import type { Mock } from 'vitest';

import { ChainId } from 'types';
import { restService } from 'utilities';
import { type GetRiskDashboardRatesHistoryResponse, getRiskDashboardRatesHistory } from '..';

vi.mock('utilities/restService');

const fakeResponse: GetRiskDashboardRatesHistoryResponse = {
  chainId: '56',
  kind: 'day',
  series: [
    {
      blockNumber: '69000000',
      blockTimestamp: '2026-11-30T00:00:00.000Z',
      byMarket: [
        {
          marketAddress: '0xfD5840Cd36d94D7229439859C0112a4185BC0255',
          underlyingAddress: '0x55d398326f99059fF775485246999027B3197955',
          supplyRatePerBlockMantissa: '9512937595',
          borrowRatePerBlockMantissa: '15854895991',
          supplyApy: 2.03,
          borrowApy: 3.39,
          supplyUsdCents: '45000000000',
          borrowsUsdCents: '30000000000',
        },
      ],
    },
  ],
};

describe('getRiskDashboardRatesHistory', () => {
  it('calls the rates history endpoint without topTokens by default and returns the payload', async () => {
    (restService as Mock).mockResolvedValue({ data: fakeResponse });

    const response = await getRiskDashboardRatesHistory({ chainId: ChainId.BSC_MAINNET });

    expect(restService).toHaveBeenCalledWith({
      endpoint: '/risk-dashboard/rates-history',
      method: 'GET',
      params: { chainId: ChainId.BSC_MAINNET },
    });
    expect(response).toEqual(fakeResponse);
  });

  it('omits topTokens when it is false', async () => {
    (restService as Mock).mockResolvedValue({ data: fakeResponse });

    await getRiskDashboardRatesHistory({ chainId: ChainId.BSC_MAINNET, topTokens: false });

    const [{ params }] = (restService as Mock).mock.calls[0];
    expect(params).toStrictEqual({ chainId: ChainId.BSC_MAINNET });
  });

  it('sends topTokens when it is true', async () => {
    (restService as Mock).mockResolvedValue({ data: fakeResponse });

    await getRiskDashboardRatesHistory({ chainId: ChainId.BSC_MAINNET, topTokens: true });

    expect(restService).toHaveBeenCalledWith({
      endpoint: '/risk-dashboard/rates-history',
      method: 'GET',
      params: { chainId: ChainId.BSC_MAINNET, topTokens: true },
    });
  });
});
