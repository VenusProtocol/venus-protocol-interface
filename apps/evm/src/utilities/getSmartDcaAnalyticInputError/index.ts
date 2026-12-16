import type { DcaInputError } from 'libs/analytics';

import type { SmartDcaAmountError } from '../getSmartDcaAmountError';

export interface GetSmartDcaAnalyticInputErrorInput {
  amountError?: SmartDcaAmountError;
  isMonthsValid?: boolean;
}

export const getSmartDcaAnalyticInputError = ({
  amountError,
  isMonthsValid = true,
}: GetSmartDcaAnalyticInputErrorInput): DcaInputError | undefined => {
  if (amountError === 'belowMinimum') {
    return 'below_minimum';
  }

  if (amountError === 'insufficientBalance') {
    return 'insufficient_balance';
  }

  return isMonthsValid ? undefined : 'months_out_of_range';
};
