import BigNumber from 'bignumber.js';

import { formatSmartDcaCents } from '..';

describe('formatSmartDcaCents', () => {
  it('always shows two decimals', () => {
    expect(formatSmartDcaCents({ value: new BigNumber(61240) })).toBe('$612.40');
    expect(formatSmartDcaCents({ value: new BigNumber(2900000) })).toBe('$29,000.00');
  });

  it('adds a sign when asked', () => {
    expect(formatSmartDcaCents({ value: new BigNumber(12081), sign: true })).toBe('+$120.81');
    expect(formatSmartDcaCents({ value: new BigNumber(-500), sign: true })).toBe('−$5.00');
  });

  it('shows non-zero amounts under one cent as below the smallest unit', () => {
    expect(formatSmartDcaCents({ value: new BigNumber(-0.035) })).toBe('< $0.01');
    expect(formatSmartDcaCents({ value: new BigNumber(0.34), sign: true })).toBe('< $0.01');
    expect(formatSmartDcaCents({ value: new BigNumber(-0.4), sign: true })).toBe('< $0.01');
    expect(formatSmartDcaCents({ value: new BigNumber(0) })).toBe('$0.00');
    expect(formatSmartDcaCents({ value: new BigNumber(0), sign: true })).toBe('+$0.00');
    expect(formatSmartDcaCents({ value: new BigNumber(1) })).toBe('$0.01');
  });

  it('shortens values from 1,000 when asked', () => {
    expect(formatSmartDcaCents({ value: new BigNumber(125000000), shorten: true })).toBe('$1.25M');
    expect(formatSmartDcaCents({ value: new BigNumber(-1234567), sign: true, shorten: true })).toBe(
      '−$12.34K',
    );
    expect(formatSmartDcaCents({ value: new BigNumber(61240), shorten: true })).toBe('$612.40');
  });

  it('starts shortening from a given value', () => {
    expect(
      formatSmartDcaCents({
        value: new BigNumber(607751412),
        sign: true,
        shorten: true,
        shortenFrom: 1000000,
      }),
    ).toBe('+$6.07M');
    expect(
      formatSmartDcaCents({
        value: new BigNumber(12345678),
        sign: true,
        shorten: true,
        shortenFrom: 1000000,
      }),
    ).toBe('+$123,456.78');
  });
});
