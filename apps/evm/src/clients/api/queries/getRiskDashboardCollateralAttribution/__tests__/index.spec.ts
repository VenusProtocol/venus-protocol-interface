import type { Mock } from 'vitest';

import { ChainId } from 'types';
import { restService } from 'utilities';
import {
  type GetRiskDashboardCollateralAttributionResponse,
  getRiskDashboardCollateralAttribution,
} from '..';

vi.mock('utilities/restService');

const fakeResponse: GetRiskDashboardCollateralAttributionResponse = {
  chainId: '56',
  asOf: { blockNumber: '136574548', blockTimestamp: '2026-11-30T07:30:00.000Z' },
  totalAttributedDebtUsdCents: '6709551496',
  pairs: [
    {
      collateralMarketAddress: '0x882C173bC7Ff3b7786CA16dfeD3DFFfb9Ee7847B',
      debtMarketAddress: '0xfD5840Cd36d94D7229439859C0112a4185BC0255',
      attributedDebtUsdCents: '6709551496',
      attributedDebtNearLiquidationUsdCents: '340194626',
      accountCount: 1815,
      debtMarketAssetClass: 'stablecoin',
    },
  ],
  debtMarkets: [
    {
      marketAddress: '0xfD5840Cd36d94D7229439859C0112a4185BC0255',
      attributedDebtUsdCents: '6709551496',
    },
  ],
  collateralMarkets: [
    {
      marketAddress: '0x882C173bC7Ff3b7786CA16dfeD3DFFfb9Ee7847B',
      attributedDebtUsdCents: '6709551496',
    },
  ],
};

describe('getRiskDashboardCollateralAttribution', () => {
  it('calls the collateral attribution endpoint and returns the payload', async () => {
    (restService as Mock).mockResolvedValue({ data: fakeResponse });

    const response = await getRiskDashboardCollateralAttribution({
      chainId: ChainId.BSC_MAINNET,
    });

    expect(restService).toHaveBeenCalledWith({
      endpoint: '/risk-dashboard/collateral-attribution',
      method: 'GET',
      params: { chainId: ChainId.BSC_MAINNET },
    });
    expect(response).toEqual(fakeResponse);
  });
});
