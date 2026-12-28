import { parseFunctionSignature } from 'utilities';
import { type Hex, decodeAbiParameters, encodeAbiParameters } from 'viem';
import { type Param, formatParam } from './formatParam';

export const formatFunctionCall = ({
  signature,
  encodedParams,
}: {
  signature: string;
  encodedParams: Hex;
}) => {
  const abiItem = parseFunctionSignature(signature);

  if (!abiItem) {
    return undefined;
  }

  try {
    const params =
      abiItem.inputs.length > 0 ? decodeAbiParameters(abiItem.inputs, encodedParams) : [];

    // Params that don't encode back to the same data mean some of that data would not be displayed
    if (encodeAbiParameters(abiItem.inputs, params) !== encodedParams.toLowerCase()) {
      return undefined;
    }

    return `${abiItem.name}(${(params as Param[]).map(formatParam).join(', ')})`;
  } catch {
    return undefined;
  }
};
