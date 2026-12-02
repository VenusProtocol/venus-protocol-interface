const MAX_SIGNIFICANT_DIGITS = 3;
// The compact suffixes stop at T
const SCIENTIFIC_NOTATION_MIN_PERCENTAGE = 1e15;

// Rates can be very small or very large, so do not cap or floor the ticks
export const formatApyAxisTick = (percentage: number) => {
  const formatter = new Intl.NumberFormat('en-US', {
    maximumSignificantDigits: MAX_SIGNIFICANT_DIGITS,
    notation: percentage >= SCIENTIFIC_NOTATION_MIN_PERCENTAGE ? 'scientific' : 'compact',
  });
  return `${formatter.format(percentage)}%`;
};
