import BigNumber from 'bignumber.js';

import type { Token } from 'types';

import { formatSmartDcaTokenChange } from '..';

const usdt = { symbol: 'USDT', decimals: 18 } as Token;

describe('formatSmartDcaTokenChange', () => {
  it('shows the change when the amount changes', () => {
    expect(
      formatSmartDcaTokenChange({
        fromTokens: new BigNumber(100),
        toTokens: new BigNumber(150.5),
        token: usdt,
        isChanged: true,
      }),
    ).toBe('100.00 USDT → 150.50 USDT');
  });

  it('shows only the current amount otherwise', () => {
    expect(
      formatSmartDcaTokenChange({
        fromTokens: new BigNumber(100),
        toTokens: new BigNumber(150),
        token: usdt,
        isChanged: false,
      }),
    ).toBe('100.00 USDT');
  });
});
