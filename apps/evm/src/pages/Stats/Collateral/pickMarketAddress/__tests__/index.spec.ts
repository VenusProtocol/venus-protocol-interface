import { pickMarketAddress } from '..';
import {
  BNB_MARKET_ADDRESS,
  BTCB_MARKET_ADDRESS,
  USDT_MARKET_ADDRESS,
} from '../../__testUtils__/fakeAttribution';

const marketAddresses = [BTCB_MARKET_ADDRESS, BNB_MARKET_ADDRESS];

describe('pickMarketAddress', () => {
  it('returns the first market when nothing is selected', () => {
    expect(pickMarketAddress({ marketAddresses })).toBe(BTCB_MARKET_ADDRESS);
  });

  it('returns the selected market when it is in the list', () => {
    expect(pickMarketAddress({ marketAddresses, selectedMarketAddress: BNB_MARKET_ADDRESS })).toBe(
      BNB_MARKET_ADDRESS,
    );
  });

  it('returns the first market when the selected market left the list', () => {
    expect(pickMarketAddress({ marketAddresses, selectedMarketAddress: USDT_MARKET_ADDRESS })).toBe(
      BTCB_MARKET_ADDRESS,
    );
  });

  it('returns undefined for an empty list', () => {
    expect(pickMarketAddress({ marketAddresses: [] })).toBeUndefined();
  });
});
