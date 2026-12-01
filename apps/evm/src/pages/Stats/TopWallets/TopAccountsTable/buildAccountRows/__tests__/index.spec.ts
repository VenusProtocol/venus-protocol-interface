import type { ApiRiskDashboardTopWallet } from 'clients/api';
import { getAddress } from 'viem';
import { buildAccountRows } from '..';

const WALLET_ADDRESS = getAddress('0x00000000000000000000000000000000000000aa');
const MARKET_A = getAddress('0x00000000000000000000000000000000000000bb');
const MARKET_B = getAddress('0x00000000000000000000000000000000000000cc');
const MARKET_C = getAddress('0x00000000000000000000000000000000000000dd');

const borrower: ApiRiskDashboardTopWallet = {
  address: WALLET_ADDRESS.toLowerCase(),
  totalSupplyUsdCents: '1000',
  totalBorrowUsdCents: '400',
  healthFactorMantissa: '1500000000000000000',
  positions: [
    {
      marketAddress: MARKET_A.toLowerCase(),
      supplyUsdCents: '1000',
      borrowUsdCents: '0',
      isCollateral: true,
    },
    {
      marketAddress: MARKET_B.toLowerCase(),
      supplyUsdCents: '0',
      borrowUsdCents: '400',
      isCollateral: false,
    },
    {
      marketAddress: MARKET_C.toLowerCase(),
      supplyUsdCents: '0',
      borrowUsdCents: '0',
      isCollateral: false,
    },
  ],
};

describe('buildAccountRows', () => {
  it('builds the net equity, health factor, largest position and market count', () => {
    expect(buildAccountRows([borrower])).toEqual([
      {
        address: WALLET_ADDRESS,
        supplyUsdCents: '1000',
        borrowUsdCents: '400',
        netEquityUsdCents: '600',
        healthFactor: 1.5,
        largestPositionMarketAddress: MARKET_A,
        marketCount: 2,
      },
    ]);
  });

  it('leaves the health factor out when the wallet has no debt', () => {
    const [row] = buildAccountRows([
      {
        ...borrower,
        totalBorrowUsdCents: '0',
        healthFactorMantissa:
          '115792089237316195423570985008687907853269984665640564039457584007913129639935',
        positions: [borrower.positions[0]],
      },
    ]);

    expect(row.healthFactor).toBeUndefined();
    expect(row.netEquityUsdCents).toBe('1000');
  });

  it('returns no largest position when the wallet has no active position', () => {
    const [row] = buildAccountRows([{ ...borrower, positions: [borrower.positions[2]] }]);

    expect(row.largestPositionMarketAddress).toBeUndefined();
    expect(row.marketCount).toBe(0);
  });
});
