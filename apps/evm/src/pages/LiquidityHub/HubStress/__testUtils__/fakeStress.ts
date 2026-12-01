import { liquidityHubs } from '__mocks__/models/liquidityHubs';
import type { ApiLiquidityHubStressPoint, GetLiquidityHubStressResponse } from 'clients/api';

export const liquidityHub = liquidityHubs[0];
export const coreYieldGroup = liquidityHub.yieldGroups[0];
export const coreSource = coreYieldGroup.sources[0];
export const UNKNOWN_ADDRESS = '0x2222222222222222222222222222222222222222';

export const makePoints = (scale: number): ApiLiquidityHubStressPoint[] =>
  Array.from({ length: 81 }, (_, index) => ({
    drawdownRatio: index / 100,
    stressedEligibleDebtUsdCents: String(index * 100 * scale),
    stressedBadDebtUsdCents: String(index * 10 * scale),
  }));

export const fakeStress: GetLiquidityHubStressResponse = {
  chainId: '56',
  scenario: 'all',
  blockNumber: '500',
  blockTimestamp: 1795046400,
  riskAsOf: { blockNumber: '490', blockTimestamp: 1795045800 },
  resources: [
    {
      yieldGroupAddress: coreYieldGroup.address,
      resourceAddress: coreSource.address,
      points: makePoints(1),
    },
    {
      yieldGroupAddress: coreYieldGroup.address,
      resourceAddress: UNKNOWN_ADDRESS,
      points: null,
    },
  ],
};
