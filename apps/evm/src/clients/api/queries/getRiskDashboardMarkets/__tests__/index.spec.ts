import type { Mock } from 'vitest';

import { ChainId } from 'types';
import { restService } from 'utilities';
import { getRiskDashboardMarkets } from '..';

vi.mock('utilities/restService');

const fakeResponse = {
  chainId: '56',
  asOf: { blockNumber: '69000000', blockTimestamp: '2026-11-30T00:00:00.000Z' },
  markets: [
    {
      marketAddress: '0xfD5840Cd36d94D7229439859C0112a4185BC0255',
      isSpokeMarket: false,
      underlyingAddress: '0x55d398326f99059fF775485246999027B3197955',
      vTokenDecimals: 8,
      totalSupplyUsdCents: '45000000000',
      totalBorrowsUsdCents: '30000000000',
      liquidityUsdCents: '15000000000',
      collateralEnabledUsdCents: '40000000000',
      supplyCapUsdCents: null,
      borrowCapUsdCents: null,
      priceMantissa: '1000000000000000000',
      supplyRatePerBlockMantissa: '9512937595',
      borrowRatePerBlockMantissa: '15854895991',
      collateralFactorMantissa: '800000000000000000',
      reserveFactorMantissa: '100000000000000000',
      liquidationThresholdMantissa: '800000000000000000',
      liquidationIncentiveMantissa: '1100000000000000000',
      topSupplierUsdCents: '5000000000',
      topBorrowerUsdCents: '3000000000',
      totalDebtAgainstUsdCents: null,
      stablecoinDebtUsdCents: null,
      bnbDebtUsdCents: null,
      otherDebtUsdCents: null,
    },
  ],
};

describe('getRiskDashboardMarkets', () => {
  it('calls the markets endpoint and returns a cap of 0 for a null cap', async () => {
    (restService as Mock).mockResolvedValue({ data: fakeResponse });

    const response = await getRiskDashboardMarkets({ chainId: ChainId.BSC_MAINNET });

    expect(restService).toHaveBeenCalledWith({
      endpoint: '/risk-dashboard/markets',
      method: 'GET',
      params: { chainId: ChainId.BSC_MAINNET },
    });
    const expectedResponse = {
      ...fakeResponse,
      markets: [{ ...fakeResponse.markets[0], supplyCapUsdCents: '0', borrowCapUsdCents: '0' }],
    };
    expect(response).toEqual(expectedResponse);
  });
});
