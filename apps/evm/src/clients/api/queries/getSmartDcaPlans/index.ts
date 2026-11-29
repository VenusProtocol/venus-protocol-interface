import { smartDcaPlansResponse } from '__mocks__/models/smartDca';
import type { SmartDcaPair, SmartDcaPlan, SmartDcaPlansSummary } from 'types';

import { formatToSmartDcaPlan } from '../getSmartDca/formatToSmartDcaPlan';
import { formatToSmartDcaPlansSummary } from '../getSmartDca/formatToSmartDcaPlansSummary';

export interface GetSmartDcaPlansInput {
  pairs: SmartDcaPair[];
}

export interface GetSmartDcaPlansOutput {
  summary: SmartDcaPlansSummary;
  plans: SmartDcaPlan[];
}

export const getSmartDcaPlans = async ({
  pairs,
}: GetSmartDcaPlansInput): Promise<GetSmartDcaPlansOutput> => {
  // TODO: fetch from API
  const { totals, result } = smartDcaPlansResponse;

  return {
    summary: formatToSmartDcaPlansSummary(totals),
    plans: result.flatMap(apiPlan => formatToSmartDcaPlan({ apiPlan, pairs }) ?? []),
  };
};
