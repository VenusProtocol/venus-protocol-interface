import type { DcaPlanContext } from 'libs/analytics';
import type { SmartDcaPlan } from 'types';

import { getSmartDcaAnalyticPeriod } from '../getSmartDcaAnalyticPeriod';

export interface GetSmartDcaPlanAnalyticContextInput {
  plan: SmartDcaPlan;
  isPaused: boolean;
}

export const getSmartDcaPlanAnalyticContext = ({
  plan,
  isPaused,
}: GetSmartDcaPlanAnalyticContextInput): DcaPlanContext => ({
  planId: plan.planId,
  assetSymbol: plan.pair.assetToken.symbol,
  stablecoinSymbol: plan.pair.stableToken.symbol,
  planState: plan.status,
  period: getSmartDcaAnalyticPeriod({ pair: plan.pair, isPaused }),
  buysCompleted: plan.completedBuys,
  totalBuys: plan.totalBuys,
});
