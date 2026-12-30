import type { ChainId, Token } from 'types';

import { fetchSmartDcaApi } from '../getSmartDca/fetchSmartDcaApi';
import {
  type SmartDcaPairsOutput,
  formatToSmartDcaPairsOutput,
} from '../getSmartDca/formatToSmartDcaPairsOutput';
import type { GetSmartDcaPairsResponse } from '../getSmartDca/types';

export interface GetSmartDcaPairsInput {
  chainId: ChainId;
  tokens: Token[];
}

export type GetSmartDcaPairsOutput = SmartDcaPairsOutput;

export const getSmartDcaPairs = async ({
  chainId,
  tokens,
}: GetSmartDcaPairsInput): Promise<GetSmartDcaPairsOutput> => {
  const response = await fetchSmartDcaApi<GetSmartDcaPairsResponse>({
    endpoint: '/smart-dca/pairs',
    chainId,
  });

  return formatToSmartDcaPairsOutput({ response, tokens });
};
