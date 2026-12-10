import BigNumber from 'bignumber.js';

import { ONE_MILLION } from 'constants/numbers';
import { PLACEHOLDER_KEY } from 'constants/placeholders';
import type { Token } from 'types';
import shortenValueWithSuffix from 'utilities/shortenValueWithSuffix';

export interface FormatSmartDcaTokensInput {
  value?: BigNumber;
  token?: Token;
  isStable?: boolean;
  decimalPlaces?: number;
  addSymbol?: boolean;
  sign?: boolean;
  shorten?: boolean;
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
  sign = false,
  shorten = false,
}: FormatSmartDcaTokensInput) => {
  if (!value || !token || value.isNaN()) {
    return PLACEHOLDER_KEY;
  }

  const assetDecimalPlaces = value.absoluteValue().isGreaterThanOrEqualTo(1)
    ? LARGE_ASSET_DECIMAL_PLACES
    : SMALL_ASSET_DECIMAL_PLACES;
  const places = decimalPlaces ?? (isStable ? STABLE_DECIMAL_PLACES : assetDecimalPlaces);
  const roundedValue = value.decimalPlaces(places, BigNumber.ROUND_DOWN);
  const withSymbol = (readableValue: string) =>
    addSymbol ? `${readableValue} ${token.symbol}` : readableValue;

  if (shorten && roundedValue.absoluteValue().isGreaterThanOrEqualTo(ONE_MILLION)) {
    const shortenedValue = shortenValueWithSuffix({
      value: roundedValue.absoluteValue(),
      maxDecimalPlaces: places,
      roundingMode: BigNumber.ROUND_DOWN,
    });
    const negativeLabel = roundedValue.isNegative() ? '−' : '';

    return withSymbol(
      `${sign && !roundedValue.isNegative() ? '+' : negativeLabel}${shortenedValue}`,
    );
  }

  if (!sign) {
    return withSymbol(
      roundedValue.isZero() && !value.isZero()
        ? `< ${new BigNumber(10).pow(-places).toFormat(places)}`
        : value.toFormat(places, BigNumber.ROUND_DOWN),
    );
  }

  if (roundedValue.isZero() && value.isGreaterThan(0)) {
    return withSymbol(`< ${new BigNumber(10).pow(-places).toFormat(places)}`);
  }

  if (roundedValue.isZero()) {
    return withSymbol(roundedValue.toFormat(places));
  }

  const signLabel = roundedValue.isNegative() ? '−' : '+';

  return withSymbol(`${signLabel}${roundedValue.absoluteValue().toFormat(places)}`);
};
