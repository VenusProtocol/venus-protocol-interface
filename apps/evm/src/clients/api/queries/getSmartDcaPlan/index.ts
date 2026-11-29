import { smartDcaPlanDetails } from '__mocks__/models/smartDca';
import type { SmartDcaPair, SmartDcaPlan } from 'types';

import { formatToSmartDcaPlan } from '../getSmartDca/formatToSmartDcaPlan';

export interface GetSmartDcaPlanInput {
  planId: string;
  pairs: SmartDcaPair[];
}

export interface GetSmartDcaPlanOutput {
  plan?: SmartDcaPlan;
}

export const getSmartDcaPlan = async ({
  planId,
  pairs,
}: GetSmartDcaPlanInput): Promise<GetSmartDcaPlanOutput> => {
  // TODO: fetch from API
  const apiPlan = smartDcaPlanDetails.find(item => item.planId === planId);

  return {
    plan: apiPlan && formatToSmartDcaPlan({ apiPlan, apiBuys: apiPlan.buys, pairs }),
  };
};
