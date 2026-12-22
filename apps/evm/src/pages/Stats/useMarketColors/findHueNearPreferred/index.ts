import { HUE_CANDIDATE_STEP_DEGREES } from '../constants';
import { minDistanceToClaimed } from '../minDistanceToClaimed';
import { wrapHue } from '../wrapHue';

const MIN_HUE_SEPARATION_DEGREES = 12;
const MAX_HUE_NUDGE_DEGREES = 60;

export const findHueNearPreferred = (preferred: number, claimedHues: number[]) => {
  if (minDistanceToClaimed(preferred, claimedHues) >= MIN_HUE_SEPARATION_DEGREES) {
    return preferred;
  }
  for (
    let offset = HUE_CANDIDATE_STEP_DEGREES;
    offset <= MAX_HUE_NUDGE_DEGREES;
    offset += HUE_CANDIDATE_STEP_DEGREES
  ) {
    for (const direction of [1, -1] as const) {
      const candidate = wrapHue(preferred + direction * offset);
      if (minDistanceToClaimed(candidate, claimedHues) >= MIN_HUE_SEPARATION_DEGREES) {
        return candidate;
      }
    }
  }
  return preferred;
};
