import BigNumber from 'bignumber.js';
import { COMPOUND_DECIMALS } from 'constants/compoundMantissa';

export const convertHealthFactorMantissaToNumber = (healthFactorMantissa: string) =>
  new BigNumber(healthFactorMantissa).shiftedBy(-COMPOUND_DECIMALS).toNumber();
