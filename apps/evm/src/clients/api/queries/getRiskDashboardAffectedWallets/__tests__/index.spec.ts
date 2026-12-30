import type { Mock } from 'vitest';

import { ChainId } from 'types';
import { restService } from 'utilities';
import { type GetRiskDashboardAffectedWalletsResponse, getRiskDashboardAffectedWallets } from '..';

vi.mock('utilities/restService');

const fakeResponse: GetRiskDashboardAffectedWalletsResponse = {
  chainId: '56',
  scenario: 'all',
  drawdownRatio: 0.3,
  asOf: { blockNumber: '136574548', blockTimestamp: '2026-11-30T07:30:00.000Z' },
  page: 1,
  limit: 50,
  total: 2343,
  wallets: [
    {
      address: '0x7546966122E636A601a3eA4497d3509F160771d8',
      comptrollerAddress: '0xfD36E2c2a6789Db23113685031d7F16329158384',
      collateralUsdCents: '991289764',
      debtUsdCents: '839870952',
      healthFactorMantissa: '1331632748265354937',
      healthFactorAtDrawdownMantissa: '935421385308251499',
      criticalDrawdownRatio: 0.251102905614244,
      badDebtUsdCents: '0',
    },
  ],
};

describe('getRiskDashboardAffectedWallets', () => {
  it('calls the affected wallets endpoint with the scenario, drawdown and page', async () => {
    (restService as Mock).mockResolvedValue({ data: fakeResponse });

    const response = await getRiskDashboardAffectedWallets({
      chainId: ChainId.BSC_MAINNET,
      scenario: 'all',
      drawdownRatio: 0.3,
      includeNearMiss: true,
      page: 1,
      limit: 50,
    });

    expect(restService).toHaveBeenCalledWith({
      endpoint: '/risk-dashboard/affected-wallets',
      method: 'GET',
      params: {
        chainId: ChainId.BSC_MAINNET,
        scenario: 'all',
        drawdownRatio: 0.3,
        includeNearMiss: true,
        page: 1,
        limit: 50,
      },
    });
    expect(response).toEqual(fakeResponse);
  });

  it('does not send includeNearMiss when it is off', async () => {
    (restService as Mock).mockResolvedValue({ data: fakeResponse });

    await getRiskDashboardAffectedWallets({
      chainId: ChainId.BSC_MAINNET,
      scenario: 'all',
      drawdownRatio: 0.3,
      includeNearMiss: false,
      page: 1,
      limit: 50,
    });

    const [{ params }] = (restService as Mock).mock.calls[0];
    expect(params.includeNearMiss).toBeUndefined();
  });
});
