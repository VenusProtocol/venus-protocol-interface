import type { DcaBlockReason } from 'libs/analytics';
import { customErrorPhrases } from 'libs/errors/customErrorPhrases';
import type { ParsedContractError } from 'libs/errors/handleContractError/parseContractError';

import {
  DEPOSIT_UNAVAILABLE_ERROR_NAMES,
  HUB_WITHDRAWAL_UNAVAILABLE_REASONS,
  PAUSED_ERROR_NAMES,
  PAUSED_REASONS,
  SMART_DCA_ERROR_NAMES,
  WITHDRAWAL_UNAVAILABLE_ERROR_NAMES,
  WITHDRAWAL_UNAVAILABLE_REASONS,
} from '../constants';
import type { SmartDcaErrorAction } from '../getSmartDcaErrorPhrase';

export const getSmartDcaBlockReason = ({
  revert,
  action,
}: {
  revert: ParsedContractError;
  action: SmartDcaErrorAction;
}): DcaBlockReason | undefined => {
  const { errorName, args } = revert;
  const reason = args?.[0];
  const isErrorReason = errorName === 'Error' && typeof reason === 'string';

  if (
    PAUSED_ERROR_NAMES.includes(errorName) ||
    errorName === 'PairPaused' ||
    (isErrorReason && PAUSED_REASONS.includes(reason))
  ) {
    return 'paused';
  }

  if (SMART_DCA_ERROR_NAMES.includes(errorName) && customErrorPhrases[errorName]) {
    return errorName === 'PlanInRunningRound' ? 'buy_started' : undefined;
  }

  if (action === 'deposit') {
    return DEPOSIT_UNAVAILABLE_ERROR_NAMES.includes(errorName)
      ? 'market_deposit_unavailable'
      : undefined;
  }

  if (
    (isErrorReason &&
      [...WITHDRAWAL_UNAVAILABLE_REASONS, ...HUB_WITHDRAWAL_UNAVAILABLE_REASONS].includes(
        reason,
      )) ||
    WITHDRAWAL_UNAVAILABLE_ERROR_NAMES.includes(errorName)
  ) {
    return 'market_withdraw_unavailable';
  }

  return undefined;
};
