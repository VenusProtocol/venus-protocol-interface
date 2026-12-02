import type { Mock } from 'vitest';

import { ChainId } from 'types';
import { restService } from 'utilities';
import { type GetRiskDashboardTopWalletsResponse, getRiskDashboardTopWallets } from '..';

vi.mock('utilities/restService');

const fakeResponse: GetRiskDashboardTopWalletsResponse = {
  chainId: '56',
  kind: 'borrowers',
  asOf: { blockNumber: '69000000', blockTimestamp: '2026-11-30T00:00:00.000Z' },
  wallets: [
    {
      address: '0x1111111111111111111111111111111111111111',
      totalSupplyUsdCents: '500000000',
      totalBorrowUsdCents: '300000000',
      healthFactorMantissa: '1350000000000000000',
      positions: [
        {
          marketAddress: '0xfD5840Cd36d94D7229439859C0112a4185BC0255',
          supplyUsdCents: '500000000',
          borrowUsdCents: '300000000',
          isCollateral: true,
        },
      ],
    },
  ],
};

describe('getRiskDashboardTopWallets', () => {
  it('calls the top wallets endpoint with the kind and limit params and returns the payload', async () => {
    (restService as Mock).mockResolvedValue({ data: fakeResponse });

    const response = await getRiskDashboardTopWallets({
      chainId: ChainId.BSC_MAINNET,
      kind: 'borrowers',
      limit: 10,
    });

    expect(restService).toHaveBeenCalledWith({
      endpoint: '/risk-dashboard/top-wallets',
      method: 'GET',
      params: { chainId: ChainId.BSC_MAINNET, kind: 'borrowers', limit: 10 },
    });
    expect(response).toEqual(fakeResponse);
  });
});
