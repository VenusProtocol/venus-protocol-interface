import type { DcaPeriod } from 'libs/analytics';
import type { SmartDcaPair } from 'types';

export interface GetSmartDcaAnalyticPeriodInput {
  pair: SmartDcaPair;
  isPaused: boolean;
}

export const getSmartDcaAnalyticPeriod = ({
  pair,
  isPaused,
}: GetSmartDcaAnalyticPeriodInput): DcaPeriod => {
  if (isPaused || pair.isPaused) {
    return 'paused';
  }

  return pair.isLocked ? 'lock' : 'open';
};
