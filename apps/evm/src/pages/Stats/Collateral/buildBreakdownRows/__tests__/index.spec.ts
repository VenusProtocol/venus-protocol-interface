import { usdt } from '__mocks__/models/tokens';
import { truncateAddress } from 'utilities';
import { buildBreakdownRows } from '..';
import { BTCB_MARKET_ADDRESS, USDT_MARKET_ADDRESS } from '../../__testUtils__/fakeAttribution';

describe('buildBreakdownRows', () => {
  it('adds a label and the share of the total to each entry', () => {
    const rows = buildBreakdownRows({
      entries: [
        { marketAddress: USDT_MARKET_ADDRESS, attributedDebtUsdCents: '6000' },
        { marketAddress: BTCB_MARKET_ADDRESS, attributedDebtUsdCents: '1000' },
      ],
      totalUsdCents: '7000',
      getMarketLabel: marketAddress =>
        marketAddress === USDT_MARKET_ADDRESS ? usdt.symbol : truncateAddress(marketAddress),
    });

    expect(rows.map(row => row.label)).toEqual(['USDT', '0x88...847B']);
    expect(rows.reduce((sum, row) => sum + row.share, 0)).toBeCloseTo(1);
  });

  it("returns a share of 0 when the total is '0'", () => {
    const [row] = buildBreakdownRows({
      entries: [{ marketAddress: USDT_MARKET_ADDRESS, attributedDebtUsdCents: '0' }],
      totalUsdCents: '0',
      getMarketLabel: truncateAddress,
    });

    expect(row.share).toBe(0);
  });
});
