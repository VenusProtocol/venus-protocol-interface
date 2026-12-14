import type { Mock } from 'vitest';

import { ChainId } from 'types';
import { restService } from 'utilities';
import {
  type GetRiskDashboardPoolDrawdownCurveResponse,
  getRiskDashboardPoolDrawdownCurve,
} from '..';

vi.mock('utilities/restService');

const fakeResponse: GetRiskDashboardPoolDrawdownCurveResponse = {
  chainId: '56',
  scenario: 'all',
  asOf: { blockNumber: '137965055', blockTimestamp: '2026-12-07T13:45:00.000Z' },
  pools: [
    {
      comptrollerAddress: '0xfD36E2c2a6789Db23113685031d7F16329158384',
      emodePoolId: '1',
      points: [
        {
          drawdownRatio: 0.3,
          eligibleWalletCount: 50,
          atRiskWalletCount: 12,
          collateralAtRiskUsdCents: '4372605',
          eligibleCollateralUsdCents: '3500000',
          eligibleAboveOneDollarCollateralUsdCents: null,
          eligibleDebtUsdCents: '3100000',
          estimatedBadDebtUsdCents: '288282',
        },
      ],
    },
  ],
};

describe('getRiskDashboardPoolDrawdownCurve', () => {
  it('calls the pool drawdown curve endpoint with the scenario and returns the payload', async () => {
    (restService as Mock).mockResolvedValue({ data: fakeResponse });

    const response = await getRiskDashboardPoolDrawdownCurve({
      chainId: ChainId.BSC_MAINNET,
      scenario: 'all',
    });

    expect(restService).toHaveBeenCalledWith({
      endpoint: '/risk-dashboard/pool-drawdown-curve',
      method: 'GET',
      params: { chainId: ChainId.BSC_MAINNET, scenario: 'all' },
    });
    expect(response).toEqual(fakeResponse);
  });
});
