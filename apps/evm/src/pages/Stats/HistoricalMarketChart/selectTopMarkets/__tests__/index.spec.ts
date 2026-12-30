import type { ApiRiskDashboardMarketSnapshotSlot } from 'clients/api';
import { getAddress } from 'viem';
import { selectTopMarkets } from '..';

const MARKET_A = getAddress('0x00000000000000000000000000000000000000aa');
const MARKET_B = getAddress('0x00000000000000000000000000000000000000bb');
const MARKET_C = getAddress('0x00000000000000000000000000000000000000cc');

const slot: ApiRiskDashboardMarketSnapshotSlot = {
  blockNumber: '1',
  blockTimestamp: '2026-01-01T00:00:00.000Z',
  totalSupplyUsdCents: '600',
  totalBorrowsUsdCents: '100',
  totalLiquidityUsdCents: '500',
  byMarket: [
    {
      marketAddress: MARKET_A.toLowerCase(),
      supplyUsdCents: '100',
      borrowsUsdCents: '0',
      liquidityUsdCents: '100',
      isLiquidityHubShareMarket: false,
    },
    {
      marketAddress: MARKET_B.toLowerCase(),
      supplyUsdCents: '300',
      borrowsUsdCents: '100',
      liquidityUsdCents: '200',
      isLiquidityHubShareMarket: false,
    },
    {
      marketAddress: MARKET_C.toLowerCase(),
      supplyUsdCents: '200',
      borrowsUsdCents: '0',
      liquidityUsdCents: '200',
      isLiquidityHubShareMarket: false,
    },
  ],
};

describe('selectTopMarkets', () => {
  it('returns the largest markets first, with checksummed addresses', () => {
    expect(selectTopMarkets({ slot, metric: 'supply', count: 2 })).toEqual([
      { marketAddress: MARKET_B, valueDollars: 3 },
      { marketAddress: MARKET_C, valueDollars: 2 },
    ]);
  });

  it('leaves out the markets without value', () => {
    expect(selectTopMarkets({ slot, metric: 'borrows', count: 10 })).toEqual([
      { marketAddress: MARKET_B, valueDollars: 1 },
    ]);
  });

  it('returns no market without a slot', () => {
    expect(selectTopMarkets({ metric: 'supply', count: 10 })).toEqual([]);
  });
});
