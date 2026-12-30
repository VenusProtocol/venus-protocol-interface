import { countActiveMarkets } from '..';

const symbolByMarketAddress: Record<string, string> = {
  '0xTRX': 'TRX',
  '0xTRXOLD': 'TRXOLD',
  '0xTUSD': 'TUSD',
  '0xTUSDOLD': 'TUSDOLD',
  '0xSXP': 'SXP',
  '0xUSDT': 'USDT',
};

const getMarketLabel = (marketAddress: string) =>
  symbolByMarketAddress[marketAddress] ?? marketAddress;

describe('countActiveMarkets', () => {
  it('counts each asset once with its deprecated market, when its total supply is at least $1K', () => {
    expect(
      countActiveMarkets({
        markets: [
          { marketAddress: '0xTRX', totalSupplyUsdCents: '60000' },
          { marketAddress: '0xTRXOLD', totalSupplyUsdCents: '60000' },
          { marketAddress: '0xTUSD', totalSupplyUsdCents: '40000' },
          { marketAddress: '0xTUSDOLD', totalSupplyUsdCents: '60000' },
          { marketAddress: '0xUSDT', totalSupplyUsdCents: '100000' },
        ],
        getMarketLabel,
      }),
    ).toBe(3);
  });

  it('leaves out an asset just under $1K', () => {
    expect(
      countActiveMarkets({
        markets: [{ marketAddress: '0xSXP', totalSupplyUsdCents: '99999' }],
        getMarketLabel,
      }),
    ).toBe(0);
  });
});
