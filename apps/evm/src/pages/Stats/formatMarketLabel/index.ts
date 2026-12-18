import type { Token } from 'types';
import { truncateAddress } from 'utilities';

export interface FormatMarketLabelInput {
  marketAddress: string;
  token?: Token;
}

export const formatMarketLabel = ({ marketAddress, token }: FormatMarketLabelInput) =>
  token?.symbol ?? truncateAddress(marketAddress);
