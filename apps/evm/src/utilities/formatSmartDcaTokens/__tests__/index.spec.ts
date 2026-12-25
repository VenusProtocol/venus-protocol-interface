import BigNumber from 'bignumber.js';

import type { Token } from 'types';

import { formatSmartDcaTokens } from '..';

const usdt = { symbol: 'USDT', decimals: 18 } as Token;
const btcb = { symbol: 'BTCB', decimals: 18 } as Token;

describe('formatSmartDcaTokens', () => {
  it('keeps two decimals for stablecoins without shortening', () => {
    expect(
      formatSmartDcaTokens({ value: new BigNumber(6083.449), token: usdt, isStable: true }),
    ).toBe('6,083.44 USDT');
  });

  it('uses six decimals below one asset token and four above', () => {
    expect(formatSmartDcaTokens({ value: new BigNumber(0.0609691), token: btcb })).toBe(
      '0.060969 BTCB',
    );
    expect(formatSmartDcaTokens({ value: new BigNumber(2.07379), token: btcb })).toBe(
      '2.0737 BTCB',
    );
  });

  it('shows non-zero dust as below the smallest unit', () => {
    expect(formatSmartDcaTokens({ value: new BigNumber(0.0000003), token: btcb })).toBe(
      '< 0.000001 BTCB',
    );
    expect(formatSmartDcaTokens({ value: new BigNumber(0), token: btcb })).toBe('0.000000 BTCB');
  });

  it('can hide the symbol', () => {
    expect(
      formatSmartDcaTokens({
        value: new BigNumber(10000),
        token: usdt,
        isStable: true,
        addSymbol: false,
      }),
    ).toBe('10,000.00');
  });

  it('signs earned amounts and shows tiny ones as below the smallest unit', () => {
    expect(
      formatSmartDcaTokens({ value: new BigNumber(1.5), token: usdt, isStable: true, sign: true }),
    ).toBe('+1.50 USDT');
    expect(
      formatSmartDcaTokens({ value: new BigNumber(-1.5), token: usdt, isStable: true, sign: true }),
    ).toBe('−1.50 USDT');
    expect(
      formatSmartDcaTokens({
        value: new BigNumber(-0.000002),
        token: usdt,
        isStable: true,
        sign: true,
      }),
    ).toBe('0.00 USDT');
    expect(formatSmartDcaTokens({ value: new BigNumber(0.0000001), token: btcb, sign: true })).toBe(
      '< 0.000001 BTCB',
    );
  });

  it('shortens values from one million when asked', () => {
    expect(
      formatSmartDcaTokens({
        value: new BigNumber(123456789012),
        token: usdt,
        isStable: true,
        shorten: true,
      }),
    ).toBe('123.45B USDT');
    expect(
      formatSmartDcaTokens({
        value: new BigNumber(2500000),
        token: btcb,
        sign: true,
        shorten: true,
      }),
    ).toBe('+2.5M BTCB');
    expect(
      formatSmartDcaTokens({
        value: new BigNumber(999999.99),
        token: usdt,
        isStable: true,
        shorten: true,
      }),
    ).toBe('999,999.99 USDT');
  });
});
