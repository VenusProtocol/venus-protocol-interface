import type { Mock } from 'vitest';

import { ChainId } from 'types';
import { restService } from 'utilities';
import {
  type GetRiskDashboardWalletAggregatesResponse,
  getRiskDashboardWalletAggregates,
} from '..';

vi.mock('utilities/restService');

const fakeResponse: GetRiskDashboardWalletAggregatesResponse = {
  chainId: '56',
  asOf: { blockNumber: '69000000', blockTimestamp: '2026-11-30T00:00:00.000Z' },
  totalSuppliers: '125000',
  suppliersWithPositionAboveMinUsdValue: '48000',
  totalBorrowers: '32000',
  borrowersWithPositionAboveMinUsdValue: '12000',
  walletsAtRisk: '240',
  walletsEligibleForLiquidation: '35',
  valueEligibleForLiquidationUsdCents: '8500000',
  totalCollateralAtRiskUsdCents: '125000000',
  totalBadDebtUsdCents: '2100000',
  walletsWithBadDebt: '18',
};

describe('getRiskDashboardWalletAggregates', () => {
  it('calls the wallet aggregates endpoint with only the chain ID and returns the payload', async () => {
    (restService as Mock).mockResolvedValue({ data: fakeResponse });

    const response = await getRiskDashboardWalletAggregates({ chainId: ChainId.BSC_MAINNET });

    expect(restService).toHaveBeenCalledWith({
      endpoint: '/risk-dashboard/wallet-aggregates',
      method: 'GET',
      params: { chainId: ChainId.BSC_MAINNET },
    });
    expect(response).toEqual(fakeResponse);
  });
});
