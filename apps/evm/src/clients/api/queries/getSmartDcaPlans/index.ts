import type { Address } from 'viem';

import type { ChainId } from 'types';

import { fetchSmartDcaApi } from '../getSmartDca/fetchSmartDcaApi';
import type { GetSmartDcaAccountPlansResponse } from '../getSmartDca/types';

export interface GetSmartDcaPlansInput {
  chainId: ChainId;
  accountAddress: Address;
}

export type GetSmartDcaPlansOutput = GetSmartDcaAccountPlansResponse;

export const getSmartDcaPlans = async ({
  chainId,
  accountAddress,
}: GetSmartDcaPlansInput): Promise<GetSmartDcaPlansOutput> =>
  fetchSmartDcaApi<GetSmartDcaAccountPlansResponse>({
    endpoint: `/account/${accountAddress}/smart-dca/plans`,
    chainId,
  });
