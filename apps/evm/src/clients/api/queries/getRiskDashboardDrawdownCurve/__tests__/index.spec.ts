import type { Mock } from 'vitest';

import { ChainId } from 'types';
import { restService } from 'utilities';
import { type GetRiskDashboardDrawdownCurveResponse, getRiskDashboardDrawdownCurve } from '..';

vi.mock('utilities/restService');

const fakeResponse: GetRiskDashboardDrawdownCurveResponse = {
  chainId: '56',
  scenario: 'btc',
  asOf: { blockNumber: '136574548', blockTimestamp: '2026-11-30T07:30:00.000Z' },
  points: [
    {
      drawdownRatio: 0.3,
      eligibleWalletCount: 5108,
      atRiskWalletCount: 1852,
      collateralAtRiskUsdCents: '10810276939',
      eligibleCollateralUsdCents: '6612340000',
      eligibleAboveOneDollarCollateralUsdCents: '6611220000',
      eligibleDebtUsdCents: '5778341800',
      estimatedBadDebtUsdCents: '265836654',
    },
  ],
};

describe('getRiskDashboardDrawdownCurve', () => {
  it('calls the drawdown curve endpoint with the scenario and returns the payload', async () => {
    (restService as Mock).mockResolvedValue({ data: fakeResponse });

    const response = await getRiskDashboardDrawdownCurve({
      chainId: ChainId.BSC_MAINNET,
      scenario: 'btc',
    });

    expect(restService).toHaveBeenCalledWith({
      endpoint: '/risk-dashboard/drawdown-curve',
      method: 'GET',
      params: { chainId: ChainId.BSC_MAINNET, scenario: 'btc' },
    });
    expect(response).toEqual(fakeResponse);
  });
});
