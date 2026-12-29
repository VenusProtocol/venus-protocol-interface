import type { ProposalAction } from 'types';
import { parseFunctionSignature } from 'utilities';
import { type Hex, concat, size, slice, toFunctionSignature } from 'viem';
import { formatFunctionCall } from './formatFunctionCall';
import { SELECTOR_SIZE, getSelector } from './getSelector';
import { knownFunctionSignatures } from './knownFunctionSignatures';

const knownSignatureMapping = new Map(
  knownFunctionSignatures.map(signature => [getSelector(signature), signature]),
);

export interface DecodedAction {
  isNativeTokenTransfer: boolean;
  functionCall?: string;
  unverifiedCallData?: Hex;
}

export const decodeAction = ({
  signature,
  callData,
}: Pick<ProposalAction, 'signature' | 'callData'>): DecodedAction => {
  // Same logic as the Timelock contract, which hashes the signature text as is
  const executedCallData = signature ? concat([getSelector(signature), callData]) : callData;

  if (size(executedCallData) === 0) {
    return { isNativeTokenTransfer: true };
  }

  if (size(executedCallData) < SELECTOR_SIZE) {
    return { isNativeTokenTransfer: false, unverifiedCallData: executedCallData };
  }

  const selector = slice(executedCallData, 0, SELECTOR_SIZE);
  const encodedParams: Hex = `0x${executedCallData.slice(selector.length)}`;

  const knownSignature = knownSignatureMapping.get(selector.toLowerCase() as Hex);
  const abiItem = parseFunctionSignature(signature);
  const isCanonicalSignature = !!abiItem && toFunctionSignature(abiItem) === signature;
  const proposalSignature = isCanonicalSignature ? signature : undefined;
  const executedSignature = knownSignature ?? proposalSignature;

  const functionCall =
    executedSignature && formatFunctionCall({ signature: executedSignature, encodedParams });

  return {
    isNativeTokenTransfer: false,
    functionCall: functionCall || undefined,
    unverifiedCallData: knownSignature && functionCall ? undefined : executedCallData,
  };
};
