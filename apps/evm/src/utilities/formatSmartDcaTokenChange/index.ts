import type BigNumber from 'bignumber.js';

import type { Token } from 'types';

import { formatSmartDcaTokens } from '../formatSmartDcaTokens';

export interface FormatSmartDcaTokenChangeInput {
  fromTokens: BigNumber;
  toTokens: BigNumber;
  token: Token;
  isChanged: boolean;
}

export const formatSmartDcaTokenChange = ({
  fromTokens,
  toTokens,
  token,
  isChanged,
}: FormatSmartDcaTokenChangeInput) => {
  const from = formatSmartDcaTokens({ value: fromTokens, token, isStable: true });

  if (!isChanged) {
    return from;
  }

  return `${from} → ${formatSmartDcaTokens({ value: toTokens, token, isStable: true })}`;
};
