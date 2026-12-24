import { formatCentsToReadableValue } from 'utilities';

// The API rounds amounts to whole cents, so an amount below 1 cent reads 0
const SUB_CENT_USD_CENTS = 0.5;

export const formatRoundedUsdCents = ({
  usdCents,
  isAmountPositive,
}: {
  usdCents: string;
  isAmountPositive: boolean;
}) =>
  formatCentsToReadableValue({
    value: usdCents === '0' && isAmountPositive ? SUB_CENT_USD_CENTS : usdCents,
  });
