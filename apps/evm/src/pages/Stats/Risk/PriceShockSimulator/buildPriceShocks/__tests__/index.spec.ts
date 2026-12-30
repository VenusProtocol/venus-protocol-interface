import { buildPriceShocks, hasInvalidPriceChange, isPriceChangePercentageValid } from '..';

const noChanges = { bnb: '', btc: '', eth: '', stablecoin: '', unclassified: '' };

describe('hasInvalidPriceChange', () => {
  it('finds a value outside the allowed range in any class', () => {
    expect(hasInvalidPriceChange(noChanges)).toBe(false);
    expect(hasInvalidPriceChange({ ...noChanges, eth: '100', bnb: '-99.9' })).toBe(false);
    expect(hasInvalidPriceChange({ ...noChanges, unclassified: '-100' })).toBe(true);
  });
});

describe('buildPriceShocks', () => {
  it('keeps the valid non-zero changes, in class order, as ratios', () => {
    expect(
      buildPriceShocks({ ...noChanges, unclassified: '-12.5', btc: '20', bnb: '-30', eth: '0' }),
    ).toEqual([
      { assetClass: 'bnb', priceChangeRatio: -0.3 },
      { assetClass: 'btc', priceChangeRatio: 0.2 },
      { assetClass: 'unclassified', priceChangeRatio: -0.125 },
    ]);
  });

  it('leaves out the values outside the allowed range', () => {
    expect(buildPriceShocks({ ...noChanges, bnb: '-100', btc: '100.1', eth: '100' })).toEqual([
      { assetClass: 'eth', priceChangeRatio: 1 },
    ]);
  });

  it('gives no shocks when every value is empty, blank or zero', () => {
    expect(buildPriceShocks({ ...noChanges, bnb: '  ', btc: '-0', eth: '0.00' })).toEqual([]);
  });

  it('reads decimals, exponents and very small values exactly', () => {
    expect(buildPriceShocks({ ...noChanges, bnb: '12.345', btc: '1e2', eth: '0.00001' })).toEqual([
      { assetClass: 'bnb', priceChangeRatio: 0.12345 },
      { assetClass: 'btc', priceChangeRatio: 1 },
      { assetClass: 'eth', priceChangeRatio: 1e-7 },
    ]);
  });
});

describe('isPriceChangePercentageValid', () => {
  it.each([
    ['', true],
    ['  ', true],
    ['-0', true],
    ['1e2', true],
    ['-99.9', true],
    ['100', true],
    ['-100', false],
    ['100.1', false],
    ['abc', false],
  ])('"%s" is valid: %s', (value, isValid) => {
    expect(isPriceChangePercentageValid(value)).toBe(isValid);
  });
});
