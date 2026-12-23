import { sanitizeSmartDcaAmount } from '..';

describe('sanitizeSmartDcaAmount', () => {
  it('keeps one decimal point', () => {
    expect(sanitizeSmartDcaAmount('1.2.3', 6)).toBe('1.23');
  });

  it('caps the decimals at the token decimals', () => {
    expect(sanitizeSmartDcaAmount('10.1234567', 6)).toBe('10.123456');
  });

  it('removes anything that is not a number', () => {
    expect(sanitizeSmartDcaAmount('1,000a', 6)).toBe('1000');
  });

  it('caps the whole part at twelve digits', () => {
    expect(sanitizeSmartDcaAmount('123456789012345678.5', 2)).toBe('123456789012.5');
  });
});
