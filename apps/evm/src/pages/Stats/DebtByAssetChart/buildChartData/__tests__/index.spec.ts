import { usdt, vai } from '__mocks__/models/tokens';
import { truncateAddress } from 'utilities';
import { buildChartData } from '..';
import { OTHERS_KEY } from '../../../HistoricalMarketChart/constants';

const USDT_MARKET_ADDRESS = '0xb7526572FFE56AB9D7489838Bf2E18e3323b441A';
const VAI_CONTROLLER_ADDRESS = '0x004065D34C6b18cE4370ced1CeBDE94865DbFAFE';
const UNKNOWN_MARKET_ADDRESS = '0x1111111111111111111111111111111111111111';

describe('buildChartData', () => {
  it('keeps the API order and labels each market with its token symbol', () => {
    const chartData = buildChartData({
      markets: [
        { marketAddress: USDT_MARKET_ADDRESS, attributedDebtUsdCents: '12718213335' },
        { marketAddress: VAI_CONTROLLER_ADDRESS, attributedDebtUsdCents: '150' },
        { marketAddress: UNKNOWN_MARKET_ADDRESS, attributedDebtUsdCents: '0' },
      ],
      getMarketLabel: marketAddress =>
        new Map([
          [USDT_MARKET_ADDRESS, usdt.symbol],
          [VAI_CONTROLLER_ADDRESS, vai.symbol],
        ]).get(marketAddress) ?? truncateAddress(marketAddress),
      othersLabel: 'Others',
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

  it('keeps the top markets and adds the other markets in one bar', () => {
    const chartData = buildChartData({
      markets: [
        { marketAddress: USDT_MARKET_ADDRESS, attributedDebtUsdCents: '300' },
        { marketAddress: VAI_CONTROLLER_ADDRESS, attributedDebtUsdCents: '200' },
        { marketAddress: UNKNOWN_MARKET_ADDRESS, attributedDebtUsdCents: '100' },
      ],
      getMarketLabel: truncateAddress,
      othersLabel: 'Others',
      topCount: 1,
    });

    expect(chartData).toEqual([
      expect.objectContaining({ marketAddress: USDT_MARKET_ADDRESS }),
      {
        marketAddress: OTHERS_KEY,
        label: 'Others',
        attributedDebtUsdCents: '300',
        attributedDebtDollars: 3,
      },
    ]);
  });

  it('keeps every market when there are no more than the top count', () => {
    expect(
      buildChartData({
        markets: [{ marketAddress: USDT_MARKET_ADDRESS, attributedDebtUsdCents: '300' }],
        getMarketLabel: truncateAddress,
        othersLabel: 'Others',
        topCount: 1,
      }),
    ).toHaveLength(1);
  });
});
