const MAX_INTEGER_DIGITS = 12;

const normalizeDecimalSeparator = (value: string) => {
  const commaCount = value.split(',').length - 1;

  return commaCount === 1 && !value.includes('.') ? value.replace(',', '.') : value;
};

export const sanitizeSmartDcaAmount = (value: string, decimals: number) => {
  const [rawIntegerPart = '', ...decimalParts] = normalizeDecimalSeparator(value)
    .replace(/[^0-9.]/g, '')
    .split('.');
  const integerPart = rawIntegerPart.slice(0, MAX_INTEGER_DIGITS);

  if (decimalParts.length === 0) {
    return integerPart;
  }

  return `${integerPart}.${decimalParts.join('').slice(0, decimals)}`;
};
