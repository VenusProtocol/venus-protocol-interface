import { sanitizeSmartDcaAmount } from '..';

describe('sanitizeSmartDcaAmount', () => {
  it('keeps one decimal point', () => {
    expect(sanitizeSmartDcaAmount('1.2.3', 6)).toBe('1.23');
  });

  it('caps the decimals at the token decimals', () => {
    expect(sanitizeSmartDcaAmount('10.1234567', 6)).toBe('10.123456');
  });

  it('removes anything that is not a number', () => {
    expect(sanitizeSmartDcaAmount('1,000.5a', 6)).toBe('1000.5');
  });

  it('reads a single comma as the decimal separator', () => {
    expect(sanitizeSmartDcaAmount('12,5', 2)).toBe('12.5');
    expect(sanitizeSmartDcaAmount('12,', 2)).toBe('12.');
  });

  it('drops commas used as thousands separators', () => {
    expect(sanitizeSmartDcaAmount('1,000,000', 2)).toBe('1000000');
    expect(sanitizeSmartDcaAmount('1,234.56', 2)).toBe('1234.56');
  });

  it('caps the whole part at twelve digits', () => {
    expect(sanitizeSmartDcaAmount('123456789012345678.5', 2)).toBe('123456789012.5');
  });
});
