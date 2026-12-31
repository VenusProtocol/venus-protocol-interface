import type { SmartDcaPair, SmartDcaPlan, SmartDcaPlansSummary } from 'types';

import { formatToSmartDcaPlan } from '../formatToSmartDcaPlan';
import { formatToSmartDcaPlansSummary } from '../formatToSmartDcaPlansSummary';
import type { GetSmartDcaAccountPlansResponse } from '../types';

export interface FormatToSmartDcaPlansOutputInput {
  response: GetSmartDcaAccountPlansResponse;
  pairs?: SmartDcaPair[];
}

export interface SmartDcaPlansOutput {
  summary: SmartDcaPlansSummary;
  plans?: SmartDcaPlan[];
}

export const formatToSmartDcaPlansOutput = ({
  response: { totals, result },
  pairs,
}: FormatToSmartDcaPlansOutputInput): SmartDcaPlansOutput => ({
  summary: formatToSmartDcaPlansSummary(totals),
  plans: pairs && result.flatMap(apiPlan => formatToSmartDcaPlan({ apiPlan, pairs }) ?? []),
});
