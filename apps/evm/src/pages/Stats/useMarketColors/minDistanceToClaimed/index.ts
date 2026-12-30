import { HUE_DEGREES_IN_CIRCLE } from '../constants';
import { hueDistance } from '../hueDistance';
import type { ColorSlot } from '../types';

const MAX_HUE_DISTANCE_DEGREES = HUE_DEGREES_IN_CIRCLE / 2;

// Only slots at the same lightness count, because a different lightness looks different
export const minDistanceToClaimed = (candidate: ColorSlot, claimedSlots: ColorSlot[]) =>
  claimedSlots
    .filter(claimed => claimed.lightnessPercentage === candidate.lightnessPercentage)
    .reduce(
      (minDistance, claimed) => Math.min(minDistance, hueDistance(candidate.hue, claimed.hue)),
      MAX_HUE_DISTANCE_DEGREES,
    );
