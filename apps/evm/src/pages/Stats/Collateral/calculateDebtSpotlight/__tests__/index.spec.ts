import { calculateDebtSpotlight } from '..';
import {
  BNB_MARKET_ADDRESS,
  BTCB_MARKET_ADDRESS,
  USDT_MARKET_ADDRESS,
  VAI_CONTROLLER_ADDRESS,
  fakeAttribution,
} from '../../__testUtils__/fakeAttribution';

describe('calculateDebtSpotlight', () => {
  it('returns the debt market total, its collateral sources and distinct users', () => {
    expect(
      calculateDebtSpotlight({
        attribution: fakeAttribution,
        debtMarketAddress: USDT_MARKET_ADDRESS,
      }),
    ).toEqual({
      totalAttributedDebtUsdCents: '9000',
      collateralSourceCount: 2,
      accountCount: 450,
      breakdownEntries: [
        { marketAddress: BTCB_MARKET_ADDRESS, attributedDebtUsdCents: '6000' },
        { marketAddress: BNB_MARKET_ADDRESS, attributedDebtUsdCents: '3000' },
      ],
    });
  });

  it('supports VAI debt and keeps a null account count', () => {
    expect(
      calculateDebtSpotlight({
        attribution: fakeAttribution,
        debtMarketAddress: VAI_CONTROLLER_ADDRESS.toLowerCase(),
      }),
    ).toEqual({
      totalAttributedDebtUsdCents: '1000',
      collateralSourceCount: 1,
      accountCount: null,
      breakdownEntries: [{ marketAddress: BTCB_MARKET_ADDRESS, attributedDebtUsdCents: '1000' }],
    });
  });

  it('returns undefined for a market that is not in the list', () => {
    expect(
      calculateDebtSpotlight({
        attribution: fakeAttribution,
        debtMarketAddress: BNB_MARKET_ADDRESS,
      }),
    ).toBeUndefined();
  });
});
