import BigNumber from 'bignumber.js';

import type { Token } from 'types';
import { convertMantissaToTokens } from 'utilities';

export const convertMantissaStringToTokens = (mantissa: string, token: Token) =>
  convertMantissaToTokens({ value: new BigNumber(mantissa), token });
