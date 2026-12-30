import { usdt, xvs } from '__mocks__/models/tokens';
import { truncateAddress } from 'utilities';
import { buildStablecoinDebtRows } from '..';

const XVS_MARKET_ADDRESS = '0x6d6F697e34145Bb95c54E77482d97cc261Dc237E';
const USDT_MARKET_ADDRESS = '0xb7526572FFE56AB9D7489838Bf2E18e3323b441A';
const UNKNOWN_MARKET_ADDRESS = '0x1111111111111111111111111111111111111111';

const getMarketLabel = (marketAddress: string) =>
  new Map([
    [XVS_MARKET_ADDRESS, xvs.symbol],
    [USDT_MARKET_ADDRESS, usdt.symbol],
  ]).get(marketAddress) ?? truncateAddress(marketAddress);

describe('buildStablecoinDebtRows', () => {
  it('builds one row per collateral with stablecoin debt', () => {
    const rows = buildStablecoinDebtRows({
      collateralMarkets: [
        {
          marketAddress: XVS_MARKET_ADDRESS,
          attributedDebtUsdCents: '5000',
          stablecoinDebtUsdCents: '1000',
          stablecoinDebtNearLiquidationUsdCents: '250',
          stablecoinDebtWithinTenPercentDropUsdCents: '400',
        },
        {
          marketAddress: UNKNOWN_MARKET_ADDRESS,
          attributedDebtUsdCents: '300',
          stablecoinDebtUsdCents: '200',
          stablecoinDebtNearLiquidationUsdCents: '0',
        },
      ],
      getMarketLabel,
    });

    expect(rows).toEqual([
      {
        marketAddress: XVS_MARKET_ADDRESS,
        label: 'XVS',
        stablecoinDebtUsdCents: '1000',
        stablecoinDebtDollars: 10,
        nearLiquidationUsdCents: '250',
        nearLiquidationShare: 0.25,
        withinTenPercentDropUsdCents: '400',
      },
      {
        marketAddress: UNKNOWN_MARKET_ADDRESS,
        label: '0x11...1111',
        stablecoinDebtUsdCents: '200',
        stablecoinDebtDollars: 2,
        nearLiquidationUsdCents: '0',
        nearLiquidationShare: 0,
        withinTenPercentDropUsdCents: null,
      },
    ]);
  });

  it('checksums the market address', () => {
    const [row] = buildStablecoinDebtRows({
      collateralMarkets: [
        {
          marketAddress: XVS_MARKET_ADDRESS.toLowerCase() as `0x${string}`,
          attributedDebtUsdCents: '5000',
          stablecoinDebtUsdCents: '1000',
          stablecoinDebtNearLiquidationUsdCents: '0',
        },
      ],
      getMarketLabel,
    });

    expect(row.marketAddress).toBe(XVS_MARKET_ADDRESS);
  });

  it("skips collaterals with '0' stablecoin debt", () => {
    const rows = buildStablecoinDebtRows({
      collateralMarkets: [
        {
          marketAddress: USDT_MARKET_ADDRESS,
          attributedDebtUsdCents: '5000',
          stablecoinDebtUsdCents: '0',
          stablecoinDebtNearLiquidationUsdCents: '0',
        },
      ],
      getMarketLabel,
    });

    expect(rows).toEqual([]);
  });

  it('skips collaterals without the stablecoin fields', () => {
    const rows = buildStablecoinDebtRows({
      collateralMarkets: [{ marketAddress: XVS_MARKET_ADDRESS, attributedDebtUsdCents: '5000' }],
      getMarketLabel,
    });

    expect(rows).toEqual([]);
  });
});
