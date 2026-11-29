export const sanitizeSmartDcaAmount = (value: string, decimals: number) => {
  const [integerPart = '', ...decimalParts] = value.replace(/[^0-9.]/g, '').split('.');

  if (decimalParts.length === 0) {
    return integerPart;
  }

  return `${integerPart}.${decimalParts.join('').slice(0, decimals)}`;
};
