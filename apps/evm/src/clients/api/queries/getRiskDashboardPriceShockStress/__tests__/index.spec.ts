import type { Mock } from 'vitest';

import { ChainId } from 'types';
import { restService } from 'utilities';
import {
  type GetRiskDashboardPriceShockStressResponse,
  getRiskDashboardPriceShockStress,
} from '..';

vi.mock('utilities/restService');

const shocks = [
  { assetClass: 'bnb' as const, priceChangeRatio: -0.3 },
  { assetClass: 'btc' as const, priceChangeRatio: 0.2 },
];

const fakeResponse: GetRiskDashboardPriceShockStressResponse = {
  chainId: '56',
  shocks,
  asOf: { blockNumber: '137965055', blockTimestamp: '2026-12-07T13:45:00.000Z' },
  totals: {
    eligibleWalletCount: 3448,
    atRiskWalletCount: 1612,
    collateralAtRiskUsdCents: '4049263797',
    eligibleCollateralUsdCents: '1520400000',
    eligibleDebtUsdCents: '1350108755',
    estimatedBadDebtUsdCents: '197839707',
  },
  page: 1,
  limit: 50,
  total: 1,
  wallets: [
    {
      address: '0x2A12f59EF51054a5C63941Cd86f5F8000D9906f5',
      comptrollerAddress: '0xfD36E2c2a6789Db23113685031d7F16329158384',
      bucket: 'eligible',
      collateralUsdCents: '434419815',
      debtUsdCents: '416742145',
      healthFactorMantissa: '1191335686962978030',
      healthFactorAfterShocksMantissa: '833934980874084621',
      badDebtUsdCents: '21815039',
    },
  ],
};

describe('getRiskDashboardPriceShockStress', () => {
  it('calls the stress endpoint with the shocks as class:ratio pairs and returns the payload', async () => {
    (restService as Mock).mockResolvedValue({ data: fakeResponse });

    const response = await getRiskDashboardPriceShockStress({
      chainId: ChainId.BSC_MAINNET,
      shocks,
      includeNearMiss: true,
      page: 1,
      limit: 50,
    });

    expect(restService).toHaveBeenCalledWith({
      endpoint: '/risk-dashboard/stress',
      method: 'GET',
      params: {
        chainId: ChainId.BSC_MAINNET,
        shocks: 'bnb:-0.3,btc:0.2',
        includeNearMiss: true,
        page: 1,
        limit: 50,
      },
    });
    expect(response).toEqual(fakeResponse);
  });

  it('sends a small ratio as a plain decimal', async () => {
    (restService as Mock).mockResolvedValue({ data: fakeResponse });

    await getRiskDashboardPriceShockStress({
      chainId: ChainId.BSC_MAINNET,
      shocks: [{ assetClass: 'eth', priceChangeRatio: -9e-7 }],
      includeNearMiss: false,
      page: 1,
      limit: 50,
    });

    const [{ params }] = (restService as Mock).mock.calls[0];
    expect(params.shocks).toBe('eth:-0.0000009');
  });
});
