import { convertAprBipsToApy } from '..';

describe('convertAprBipsToApy', () => {
  it('converts APR bips to APY', () => {
    const res = convertAprBipsToApy({
      aprBips: '23',
    });

    expect(res).toMatchInlineSnapshot('"0.23026397657694986"');
  });

  it('compounds an APR below the threshold', () => {
    const res = convertAprBipsToApy({
      aprBips: '3549',
    });

    expect(res.toNumber()).toBeGreaterThan(35.49);
  });

  it('does not compound an APR at the threshold', () => {
    const res = convertAprBipsToApy({
      aprBips: '3550',
    });

    expect(res.toFixed()).toBe('35.5');
  });

  it('does not compound an APR above the threshold', () => {
    const res = convertAprBipsToApy({
      aprBips: '49890',
    });

    expect(res.toFixed()).toBe('498.9');
  });
});
