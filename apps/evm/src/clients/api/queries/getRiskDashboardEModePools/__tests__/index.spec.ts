import type { Mock } from 'vitest';

import { ChainId } from 'types';
import { restService } from 'utilities';
import { type GetRiskDashboardEModePoolsResponse, getRiskDashboardEModePools } from '..';

vi.mock('utilities/restService');

const fakeResponse: GetRiskDashboardEModePoolsResponse = {
  chainId: '56',
  settings: [
    {
      poolId: '1',
      label: 'Stablecoins',
      isActive: true,
      marketAddress: '0xfD5840Cd36d94D7229439859C0112a4185BC0255',
      collateralFactorMantissa: '900000000000000000',
      liquidationThresholdMantissa: '930000000000000000',
      liquidationIncentiveMantissa: '1040000000000000000',
      canBeCollateral: true,
      isBorrowable: true,
    },
  ],
};

describe('getRiskDashboardEModePools', () => {
  it('calls the E-mode pools endpoint and returns the payload', async () => {
    (restService as Mock).mockResolvedValue({ data: fakeResponse });

    const response = await getRiskDashboardEModePools({ chainId: ChainId.BSC_MAINNET });

    expect(restService).toHaveBeenCalledWith({
      endpoint: '/risk-dashboard/emode-pools',
      method: 'GET',
      params: { chainId: ChainId.BSC_MAINNET },
    });
    expect(response).toEqual(fakeResponse);
  });
});
