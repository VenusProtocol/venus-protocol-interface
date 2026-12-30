import type { Mock } from 'vitest';

import { ChainId } from 'types';
import { restService } from 'utilities';
import {
  type GetRiskDashboardWalletsInput,
  type GetRiskDashboardWalletsResponse,
  getRiskDashboardWallets,
} from '..';

vi.mock('utilities/restService');

const fakeVUsdtAddress = '0xfD5840Cd36d94D7229439859C0112a4185BC0255';
const fakeVBnbAddress = '0xA07c5b74C9B40447a954e1466938b865b6BBea36';

const fakeInput: GetRiskDashboardWalletsInput = {
  chainId: ChainId.BSC_MAINNET,
  page: 0,
  limit: 25,
  orderBy: 'healthFactor',
  order: 'asc',
};

const fakeResponse: GetRiskDashboardWalletsResponse = {
  chainId: '56',
  asOf: { blockNumber: '69000000', blockTimestamp: '2026-11-30T00:00:00.000Z' },
  page: 0,
  limit: 25,
  total: 1,
  wallets: [
    {
      address: '0x1111111111111111111111111111111111111111',
      totalSupplyUsdCents: '500000000',
      totalCollateralUsdCents: '500000000',
      totalBorrowUsdCents: '480000000',
      healthFactorMantissa: '830000000000000000',
      badDebtUsdCents: '0',
      badDebtStartedAt: null,
      badDebtStartedAtIsFloor: false,
      positions: [
        {
          marketAddress: fakeVUsdtAddress,
          supplyUsdCents: '500000000',
          borrowUsdCents: '480000000',
          isCollateral: true,
        },
      ],
    },
  ],
};

describe('getRiskDashboardWallets', () => {
  it('calls the wallets endpoint with all filters, joins address lists and returns the payload', async () => {
    (restService as Mock).mockResolvedValue({ data: fakeResponse });

    const response = await getRiskDashboardWallets({
      ...fakeInput,
      riskStatus: 'eligible_for_liquidation',
      minPositionUsdCents: 10000,
      accountAddresses: [fakeResponse.wallets[0].address],
      marketAddresses: [fakeVUsdtAddress, fakeVBnbAddress],
      suppliedMarketAddresses: [fakeVUsdtAddress],
      borrowedMarketAddresses: [fakeVBnbAddress],
    });

    expect(restService).toHaveBeenCalledWith({
      endpoint: '/risk-dashboard/wallets',
      method: 'GET',
      params: {
        chainId: ChainId.BSC_MAINNET,
        page: 0,
        limit: 25,
        orderBy: 'healthFactor',
        order: 'asc',
        riskStatus: 'eligible_for_liquidation',
        minPositionUsdCents: 10000,
        accountAddresses: fakeResponse.wallets[0].address,
        marketAddresses: `${fakeVUsdtAddress},${fakeVBnbAddress}`,
        suppliedMarketAddresses: fakeVUsdtAddress,
        borrowedMarketAddresses: fakeVBnbAddress,
      },
    });
    expect(response).toEqual(fakeResponse);
  });

  it('does not send empty address lists', async () => {
    (restService as Mock).mockResolvedValue({ data: fakeResponse });

    await getRiskDashboardWallets({ ...fakeInput, marketAddresses: [] });

    const [{ params }] = (restService as Mock).mock.calls[0];
    expect(params.marketAddresses).toBeUndefined();
  });
});
