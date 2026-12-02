import { HUE_CANDIDATE_STEP_DEGREES, HUE_DEGREES_IN_CIRCLE } from '../constants';
import { minDistanceToClaimed } from '../minDistanceToClaimed';

export const findFurthestFreeHue = (claimedHues: number[]) => {
  let bestHue = 0;
  let bestDistance = -1;
  for (
    let candidate = 0;
    candidate < HUE_DEGREES_IN_CIRCLE;
    candidate += HUE_CANDIDATE_STEP_DEGREES
  ) {
    const distance = minDistanceToClaimed(candidate, claimedHues);
    if (distance > bestDistance) {
      bestDistance = distance;
      bestHue = candidate;
    }
  }
  return bestHue;
};
