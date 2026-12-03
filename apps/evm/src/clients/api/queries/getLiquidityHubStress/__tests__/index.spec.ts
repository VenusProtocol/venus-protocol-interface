import type { Mock } from 'vitest';

import { ChainId } from 'types';
import { restService } from 'utilities';
import { type GetLiquidityHubStressResponse, getLiquidityHubStress } from '..';

vi.mock('utilities/restService');

const HUB_ADDRESS = '0x9D2D9592cF8DFbf59107fAab703d08494BE14617';

const fakeResponse: GetLiquidityHubStressResponse = {
  chainId: '56',
  scenario: 'bnb',
  blockNumber: '500',
  blockTimestamp: 1795046400,
  riskAsOf: { blockNumber: '490', blockTimestamp: 1795045800 },
  resources: [
    {
      yieldGroupAddress: '0x1111111111111111111111111111111111111111',
      resourceAddress: '0x2222222222222222222222222222222222222222',
      points: null,
    },
  ],
};

describe('getLiquidityHubStress', () => {
  it('calls the hub stress endpoint with the scenario and returns the payload', async () => {
    (restService as Mock).mockResolvedValue({ data: fakeResponse });

    const response = await getLiquidityHubStress({
      chainId: ChainId.BSC_MAINNET,
      hubAddress: HUB_ADDRESS,
      scenario: 'bnb',
    });

    expect(restService).toHaveBeenCalledWith({
      endpoint: `/liquidity-hub/hubs/${HUB_ADDRESS}/stress`,
      method: 'GET',
      params: { chainId: ChainId.BSC_MAINNET, scenario: 'bnb' },
    });
    expect(response).toEqual(fakeResponse);
  });
});
