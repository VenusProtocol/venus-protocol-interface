import type { ApiRiskDashboardMarketSnapshotSlot } from 'clients/api';
import { removeLiquidityHubShareMarkets } from '..';

const coreMarketPoint = {
  marketAddress: '0x00000000000000000000000000000000000000aa',
  supplyUsdCents: '300',
  borrowsUsdCents: '100',
  liquidityUsdCents: '200',
  isLiquidityHubShareMarket: false,
};

const hubShareMarketPoint = {
  marketAddress: '0x00000000000000000000000000000000000000bb',
  supplyUsdCents: '50',
  borrowsUsdCents: '0',
  liquidityUsdCents: '50',
  isLiquidityHubShareMarket: true,
};

const slot: ApiRiskDashboardMarketSnapshotSlot = {
  blockNumber: '1',
  blockTimestamp: '2026-01-01T00:00:00.000Z',
  totalSupplyUsdCents: '300',
  totalBorrowsUsdCents: '100',
  totalLiquidityUsdCents: '200',
  byMarket: [coreMarketPoint, hubShareMarketPoint],
};

describe('removeLiquidityHubShareMarkets', () => {
  it('removes the Liquidity Hub share markets and keeps the slot totals', () => {
    expect(removeLiquidityHubShareMarkets([slot])).toEqual([
      { ...slot, byMarket: [coreMarketPoint] },
    ]);
  });
});
