import { BaseError, ContractFunctionRevertedError, type Hex } from 'viem';

import { decodeWithContractErrorAbis } from 'libs/errors/handleContractError/decodeWithContractErrorAbis';
import {
  type ParsedContractError,
  parseContractError,
} from 'libs/errors/handleContractError/parseContractError';

export const parseSmartDcaRevert = (error: unknown): ParsedContractError | undefined => {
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
