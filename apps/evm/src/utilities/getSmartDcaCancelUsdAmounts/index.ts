import type { SmartDcaPlan } from 'types';

import { getSmartDcaUsdAmount } from '../getSmartDcaUsdAmount';

export const getSmartDcaCancelUsdAmounts = (plan: SmartDcaPlan) => ({
  usdAmount: getSmartDcaUsdAmount(
    plan.holdingCents && plan.waitingCents && plan.holdingCents.plus(plan.waitingCents),
  ),
  waitingUsdAmount: getSmartDcaUsdAmount(plan.waitingCents),
  holdingUsdAmount: getSmartDcaUsdAmount(plan.holdingCents),
});
