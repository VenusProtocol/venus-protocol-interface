import type { ApiRiskDashboardMarket } from 'clients/api';
import { calculateCollateralDeepDive } from '..';
import {
  BNB_MARKET_ADDRESS,
  BTCB_MARKET_ADDRESS,
  USDT_MARKET_ADDRESS,
  VAI_CONTROLLER_ADDRESS,
  fakeAttribution,
} from '../../__testUtils__/fakeAttribution';

const makeMarket = (
  marketAddress: `0x${string}`,
  totalSupplyUsdCents: string,
  collateralEnabledUsdCents: string,
) => ({ marketAddress, totalSupplyUsdCents, collateralEnabledUsdCents }) as ApiRiskDashboardMarket;

describe('calculateCollateralDeepDive', () => {
  it('returns the deposits, the debt supported and its debt assets', () => {
    expect(
      calculateCollateralDeepDive({
        attribution: fakeAttribution,
        markets: [makeMarket(BTCB_MARKET_ADDRESS, '50000', '40000')],
        collateralMarketAddress: BTCB_MARKET_ADDRESS,
      }),
    ).toEqual({
      totalDepositedUsdCents: '50000',
      collateralEnabledUsdCents: '40000',
      usedAsCollateralRatio: 0.8,
      debtSupportedUsdCents: '7000',
      debtAssetCount: 2,
      accountCount: 320,
      breakdownEntries: [
        { marketAddress: USDT_MARKET_ADDRESS, attributedDebtUsdCents: '6000' },
        { marketAddress: VAI_CONTROLLER_ADDRESS, attributedDebtUsdCents: '1000' },
      ],
    });
  });

  it("returns no used-as-collateral ratio when total deposited is '0'", () => {
    const deepDive = calculateCollateralDeepDive({
      attribution: fakeAttribution,
      markets: [makeMarket(BNB_MARKET_ADDRESS, '0', '0')],
      collateralMarketAddress: BNB_MARKET_ADDRESS,
    });

    expect(deepDive?.usedAsCollateralRatio).toBeNull();
    expect(deepDive?.accountCount).toBeUndefined();
  });

  it('returns undefined for a market that is not a collateral market', () => {
    expect(
      calculateCollateralDeepDive({
        attribution: fakeAttribution,
        markets: [],
        collateralMarketAddress: USDT_MARKET_ADDRESS,
      }),
    ).toBeUndefined();
  });

  it('returns no deposits when the market is missing from the markets list', () => {
    const deepDive = calculateCollateralDeepDive({
      attribution: fakeAttribution,
      markets: [],
      collateralMarketAddress: BNB_MARKET_ADDRESS,
    });

    expect(deepDive?.totalDepositedUsdCents).toBeUndefined();
    expect(deepDive?.usedAsCollateralRatio).toBeNull();
    expect(deepDive?.debtSupportedUsdCents).toBe('3000');
  });
});
