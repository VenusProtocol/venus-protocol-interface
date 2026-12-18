import { usdt, vai } from '__mocks__/models/tokens';
import { buildChartData } from '..';

const USDT_MARKET_ADDRESS = '0xb7526572FFE56AB9D7489838Bf2E18e3323b441A';
const VAI_CONTROLLER_ADDRESS = '0x004065D34C6b18cE4370ced1CeBDE94865DbFAFE';
const UNKNOWN_MARKET_ADDRESS = '0x1111111111111111111111111111111111111111';

describe('buildChartData', () => {
  it('keeps the API order and labels each market with its token symbol', () => {
    const chartData = buildChartData({
      debtMarkets: [
        { marketAddress: USDT_MARKET_ADDRESS, attributedDebtUsdCents: '12718213335' },
        { marketAddress: VAI_CONTROLLER_ADDRESS, attributedDebtUsdCents: '150' },
        { marketAddress: UNKNOWN_MARKET_ADDRESS, attributedDebtUsdCents: '0' },
      ],
      getTokenByMarketAddress: marketAddress =>
        new Map([
          [USDT_MARKET_ADDRESS, usdt],
          [VAI_CONTROLLER_ADDRESS, vai],
        ]).get(marketAddress),
    });

    expect(chartData).toEqual([
      {
        marketAddress: USDT_MARKET_ADDRESS,
        label: 'USDT',
        attributedDebtUsdCents: '12718213335',
        attributedDebtDollars: 127182133.35,
      },
      {
        marketAddress: VAI_CONTROLLER_ADDRESS,
        label: 'VAI',
        attributedDebtUsdCents: '150',
        attributedDebtDollars: 1.5,
      },
      {
        marketAddress: UNKNOWN_MARKET_ADDRESS,
        label: '0x11...1111',
        attributedDebtUsdCents: '0',
        attributedDebtDollars: 0,
      },
    ]);
  });
});
