import { buildChartData } from '..';

const USDT_MARKET_ADDRESS = '0xfD5840Cd36d94D7229439859C0112a4185BC0255';
const VAI_MARKET_ADDRESS = '0x004065D34C6b18cE4370ced1CeBDE94865DbFAFE';

const makeWallet = ({
  borrowUsdCents,
  vaiDebtUsdCents,
}: {
  borrowUsdCents?: string;
  vaiDebtUsdCents?: string;
}) => ({
  address: '0x7546966122E636A601a3eA4497d3509F160771d8',
  totalSupplyUsdCents: '0',
  totalBorrowUsdCents: '0',
  healthFactorMantissa: '0',
  vaiDebtUsdCents,
  positions: borrowUsdCents
    ? [
        {
          marketAddress: USDT_MARKET_ADDRESS,
          supplyUsdCents: '0',
          borrowUsdCents,
          isCollateral: false,
        },
      ]
    : [],
});

describe('buildChartData', () => {
  it('adds a VAI borrow segment and counts VAI in the borrow total', () => {
    const [datum] = buildChartData({
      wallets: [makeWallet({ borrowUsdCents: '10000', vaiDebtUsdCents: '5000' })],
      vaiMarketAddress: VAI_MARKET_ADDRESS,
    });

    expect(datum[`borrow:${USDT_MARKET_ADDRESS}`]).toBe(-100);
    expect(datum[`borrow:${VAI_MARKET_ADDRESS}`]).toBe(-50);
    expect(datum.borrowTotal).toBe(150);
  });

  it('shows a wallet with VAI debt and no positions', () => {
    const [datum] = buildChartData({
      wallets: [makeWallet({ vaiDebtUsdCents: '5000' })],
      vaiMarketAddress: VAI_MARKET_ADDRESS,
    });

    expect(datum[`borrow:${VAI_MARKET_ADDRESS}`]).toBe(-50);
    expect(datum.borrowTotal).toBe(50);
    expect(datum.supplyTotal).toBe(0);
  });

  it("adds no VAI segment when VAI debt is '0' or missing", () => {
    const data = buildChartData({
      wallets: [
        makeWallet({ borrowUsdCents: '10000', vaiDebtUsdCents: '0' }),
        makeWallet({ borrowUsdCents: '10000' }),
      ],
      vaiMarketAddress: VAI_MARKET_ADDRESS,
    });

    for (const datum of data) {
      expect(datum).not.toHaveProperty(`borrow:${VAI_MARKET_ADDRESS}`);
      expect(datum.borrowTotal).toBe(100);
    }
  });
});
