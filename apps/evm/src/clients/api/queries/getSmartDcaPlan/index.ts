import type { Address } from 'viem';

import type { ChainId, SmartDcaPair, SmartDcaPlan } from 'types';

import { fetchSmartDcaApi } from '../getSmartDca/fetchSmartDcaApi';
import { formatToSmartDcaPlan } from '../getSmartDca/formatToSmartDcaPlan';
import type { GetSmartDcaAccountPlanResponse } from '../getSmartDca/types';

export interface GetSmartDcaPlanInput {
  chainId: ChainId;
  accountAddress: Address;
  planId: string;
  pairs: SmartDcaPair[];
}

export interface GetSmartDcaPlanOutput {
  plan?: SmartDcaPlan;
}

export const getSmartDcaPlan = async ({
  chainId,
  accountAddress,
  planId,
  pairs,
}: GetSmartDcaPlanInput): Promise<GetSmartDcaPlanOutput> => {
  const apiPlan = await fetchSmartDcaApi<GetSmartDcaAccountPlanResponse | undefined>({
    endpoint: `/account/${accountAddress}/smart-dca/plans/${planId}`,
    chainId,
    isNotFoundAllowed: true,
  });

  if (!apiPlan) {
    return { plan: undefined };
  }

  return {
    plan: formatToSmartDcaPlan({ apiPlan, apiBuys: apiPlan.buys, pairs }),
  };
};
