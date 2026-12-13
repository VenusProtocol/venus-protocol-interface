import type { BaseError } from 'viem';

import { invalidateSmartDcaQueryKeys } from 'clients/api/mutations/invalidateSmartDcaQueries/invalidateSmartDcaQueryKeys';
import { handleError, isUserRejectedTxError, logError } from 'libs/errors';
import { ContractErrorNotice } from 'libs/errors/ContractErrorNotice';
import { displayNotification } from 'libs/notifications';
import type { SmartDcaPair } from 'types';

import { type SmartDcaErrorAction, getSmartDcaErrorPhrase } from './getSmartDcaErrorPhrase';
import { parseSmartDcaRevert } from './parseSmartDcaRevert';

export type { SmartDcaErrorAction } from './getSmartDcaErrorPhrase';

export interface HandleSmartDcaErrorInput {
  error: unknown;
  action: SmartDcaErrorAction;
  pair: SmartDcaPair;
}

export const handleSmartDcaError = ({ error, action, pair }: HandleSmartDcaErrorInput) => {
  const revert = isUserRejectedTxError({ error }) ? undefined : parseSmartDcaRevert(error);

  if (!revert) {
    handleError({ error });
    return;
  }

  invalidateSmartDcaQueryKeys();

  displayNotification({
    variant: 'error',
    description: (
      <ContractErrorNotice
        friendlyPhrase={getSmartDcaErrorPhrase({ revert, action, pair })}
        errorName={revert.errorName}
        signature={revert.signature}
        rawMessage={(error as BaseError).message}
      />
    ),
  });
  logError(error);
};
