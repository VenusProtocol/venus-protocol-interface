import { BaseError, ContractFunctionRevertedError, type Hex } from 'viem';

import { invalidateSmartDcaQueryKeys } from 'clients/api/mutations/invalidateSmartDcaQueries/invalidateSmartDcaQueryKeys';
import { smartDcaAbi } from 'libs/contracts';
import { handleError, isUserRejectedTxError, logError } from 'libs/errors';
import { ContractErrorNotice } from 'libs/errors/ContractErrorNotice';
import { customErrorPhrases } from 'libs/errors/customErrorPhrases';
import { decodeWithContractErrorAbis } from 'libs/errors/handleContractError/decodeWithContractErrorAbis';
import {
  type ParsedContractError,
  parseContractError,
} from 'libs/errors/handleContractError/parseContractError';
import { displayNotification } from 'libs/notifications';
import { t } from 'libs/translations';
import type { SmartDcaPair } from 'types';

export type SmartDcaErrorAction = 'deposit' | 'withdraw';

export interface HandleSmartDcaErrorInput {
  error: unknown;
  action: SmartDcaErrorAction;
  pair: SmartDcaPair;
}

const SMART_DCA_ERROR_NAMES: string[] = smartDcaAbi.flatMap(item =>
  item.type === 'error' ? [item.name] : [],
);

const PAUSED_REASONS = ['Pausable: paused'];
const PAUSED_ERROR_NAMES = ['EnforcedPause'];
const WITHDRAWAL_UNAVAILABLE_REASONS = ['math error', 'action is paused'];
const HUB_WITHDRAWAL_UNAVAILABLE_REASONS = ['ERC4626: redeem more than max'];

const HUB_ERROR_NAMES = [
  'HubCapacityExceeded',
  'HubInsufficientLiquidity',
  'HubPaused',
  'HubWithdrawCapExceeded',
  'YieldGroupPaused',
];

const DEPOSIT_UNAVAILABLE_ERROR_NAMES = [
  'ActionPaused',
  'HubCapacityExceeded',
  'HubPaused',
  'SupplyCapExceeded',
  'YieldGroupPaused',
];

const WITHDRAWAL_UNAVAILABLE_ERROR_NAMES = [
  'ActionPaused',
  'HubInsufficientLiquidity',
  'HubPaused',
  'HubWithdrawCapExceeded',
  'RedeemTransferOutNotPossible',
  'YieldGroupPaused',
];

const parseSmartDcaRevert = (error: unknown): ParsedContractError | undefined => {
  const parsed = parseContractError(error);

  if (parsed || !(error instanceof BaseError)) {
    return parsed;
  }

  const reverted = error.walk(item => item instanceof ContractFunctionRevertedError);
  const raw = reverted instanceof ContractFunctionRevertedError ? reverted.raw : undefined;

  if (!raw || raw === '0x') {
    return undefined;
  }

  const signature = raw.slice(0, 10) as Hex;

  return (
    decodeWithContractErrorAbis(raw, signature) ?? { errorName: 'UnknownContractError', signature }
  );
};

const getSmartDcaErrorPhrase = ({
  revert,
  action,
  pair,
}: {
  revert: ParsedContractError;
  action: SmartDcaErrorAction;
  pair: SmartDcaPair;
}) => {
  const { errorName, args } = revert;
  const reason = args?.[0];

  if (
    PAUSED_ERROR_NAMES.includes(errorName) ||
    (errorName === 'Error' && typeof reason === 'string' && PAUSED_REASONS.includes(reason))
  ) {
    return t('smartDca.txError.paused');
  }

  if (SMART_DCA_ERROR_NAMES.includes(errorName) && customErrorPhrases[errorName]) {
    return customErrorPhrases[errorName];
  }

  if (action === 'deposit' && DEPOSIT_UNAVAILABLE_ERROR_NAMES.includes(errorName)) {
    return t('smartDca.txError.depositsUnavailable', { tokenSymbol: pair.stableToken.symbol });
  }

  if (
    action === 'withdraw' &&
    errorName === 'Error' &&
    typeof reason === 'string' &&
    WITHDRAWAL_UNAVAILABLE_REASONS.includes(reason)
  ) {
    return t('smartDca.txError.withdrawalsUnavailable', { tokenSymbol: pair.assetToken.symbol });
  }

  if (
    action === 'withdraw' &&
    errorName === 'Error' &&
    typeof reason === 'string' &&
    HUB_WITHDRAWAL_UNAVAILABLE_REASONS.includes(reason)
  ) {
    return t('smartDca.txError.withdrawalsUnavailable', { tokenSymbol: pair.stableToken.symbol });
  }

  if (action === 'withdraw' && WITHDRAWAL_UNAVAILABLE_ERROR_NAMES.includes(errorName)) {
    const token = HUB_ERROR_NAMES.includes(errorName) ? pair.stableToken : pair.assetToken;

    return t('smartDca.txError.withdrawalsUnavailable', { tokenSymbol: token.symbol });
  }

  return t('smartDca.txError.failed');
};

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
