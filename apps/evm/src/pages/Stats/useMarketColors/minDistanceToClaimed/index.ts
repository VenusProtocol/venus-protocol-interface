import { HUE_DEGREES_IN_CIRCLE } from '../constants';
import { hueDistance } from '../hueDistance';

export const minDistanceToClaimed = (candidate: number, claimedHues: number[]) => {
  if (claimedHues.length === 0) {
    return HUE_DEGREES_IN_CIRCLE;
  }
  let minDistance = HUE_DEGREES_IN_CIRCLE;
  for (const claimed of claimedHues) {
    const distance = hueDistance(candidate, claimed);
    if (distance < minDistance) {
      minDistance = distance;
    }
  }
  return minDistance;
};
