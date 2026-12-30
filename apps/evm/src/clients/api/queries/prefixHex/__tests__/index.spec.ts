import { prefixHex } from '..';

describe('prefixHex', () => {
  it('adds the 0x prefix when it is missing', () => {
    expect(prefixHex('fd5840cd')).toBe('0xfd5840cd');
  });

  it('keeps a value that already has the 0x prefix', () => {
    expect(prefixHex('0xfd5840cd')).toBe('0xfd5840cd');
  });
});
