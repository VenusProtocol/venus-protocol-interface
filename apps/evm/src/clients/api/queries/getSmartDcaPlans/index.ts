import type { Address } from 'viem';

import type { ChainId, SmartDcaPair } from 'types';

import { fetchSmartDcaApi } from '../getSmartDca/fetchSmartDcaApi';
import {
  type SmartDcaPlansOutput,
  formatToSmartDcaPlansOutput,
} from '../getSmartDca/formatToSmartDcaPlansOutput';
import type { GetSmartDcaAccountPlansResponse } from '../getSmartDca/types';

export interface GetSmartDcaPlansInput {
  chainId: ChainId;
  accountAddress: Address;
  pairs: SmartDcaPair[];
}

export type GetSmartDcaPlansOutput = SmartDcaPlansOutput;

export const getSmartDcaPlans = async ({
  chainId,
  accountAddress,
  pairs,
}: GetSmartDcaPlansInput): Promise<GetSmartDcaPlansOutput> => {
  const response = await fetchSmartDcaApi<GetSmartDcaAccountPlansResponse>({
    endpoint: `/account/${accountAddress}/smart-dca/plans`,
    chainId,
  });

  return formatToSmartDcaPlansOutput({ response, pairs });
};
