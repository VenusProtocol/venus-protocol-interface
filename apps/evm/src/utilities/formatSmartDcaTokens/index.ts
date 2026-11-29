import BigNumber from 'bignumber.js';

import { PLACEHOLDER_KEY } from 'constants/placeholders';
import type { Token } from 'types';

export interface FormatSmartDcaTokensInput {
  value?: BigNumber;
  token?: Token;
  isStable?: boolean;
  decimalPlaces?: number;
  addSymbol?: boolean;
}

const STABLE_DECIMAL_PLACES = 2;
const LARGE_ASSET_DECIMAL_PLACES = 4;
const SMALL_ASSET_DECIMAL_PLACES = 6;

export const formatSmartDcaTokens = ({
  value,
  token,
  isStable = false,
  decimalPlaces,
  addSymbol = true,
}: FormatSmartDcaTokensInput) => {
  if (!value || !token || value.isNaN()) {
    return PLACEHOLDER_KEY;
  }

  const assetDecimalPlaces = value.absoluteValue().isGreaterThanOrEqualTo(1)
    ? LARGE_ASSET_DECIMAL_PLACES
    : SMALL_ASSET_DECIMAL_PLACES;
  const places = decimalPlaces ?? (isStable ? STABLE_DECIMAL_PLACES : assetDecimalPlaces);
  const readableValue = value.toFormat(places, BigNumber.ROUND_DOWN);

  return addSymbol ? `${readableValue} ${token.symbol}` : readableValue;
};
