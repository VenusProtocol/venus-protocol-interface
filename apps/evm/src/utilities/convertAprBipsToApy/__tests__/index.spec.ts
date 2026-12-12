import { MAX_COMPOUNDED_APR_BIPS, convertAprBipsToApy } from '..';

describe('convertAprBipsToApy', () => {
  it('converts APR bips to APY', () => {
    const res = convertAprBipsToApy({
      aprBips: '23',
    });

    expect(res).toMatchInlineSnapshot('"0.23026397657694986"');
  });

  it('compounds an APR just below the limit', () => {
    const res = convertAprBipsToApy({
      aprBips: `${MAX_COMPOUNDED_APR_BIPS - 1}`,
    });

    expect(res.toNumber()).toBeCloseTo(42.58, 2);
  });

  it('returns the APR without compounding from the limit on', () => {
    expect(convertAprBipsToApy({ aprBips: `${MAX_COMPOUNDED_APR_BIPS}` }).toFixed()).toBe('35.5');
    expect(convertAprBipsToApy({ aprBips: '49887' }).toFixed()).toBe('498.87');
  });
});
