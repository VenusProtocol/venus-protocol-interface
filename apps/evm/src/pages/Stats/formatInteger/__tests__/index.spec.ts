import { formatInteger } from '..';

describe('formatInteger', () => {
  it('adds thousands separators to a string or a number', () => {
    expect(formatInteger('46022')).toBe('46,022');
    expect(formatInteger(2906)).toBe('2,906');
  });
});
