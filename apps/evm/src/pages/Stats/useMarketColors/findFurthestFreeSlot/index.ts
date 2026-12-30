import {
  CHART_COLOR_LIGHTNESS_PERCENTAGES,
  HUE_CANDIDATE_STEP_DEGREES,
  HUE_DEGREES_IN_CIRCLE,
} from '../constants';
import { minDistanceToClaimed } from '../minDistanceToClaimed';
import type { ColorSlot } from '../types';

const CANDIDATE_SLOTS: ColorSlot[] = CHART_COLOR_LIGHTNESS_PERCENTAGES.flatMap(
  lightnessPercentage =>
    Array.from({ length: HUE_DEGREES_IN_CIRCLE / HUE_CANDIDATE_STEP_DEGREES }, (_, index) => ({
      hue: index * HUE_CANDIDATE_STEP_DEGREES,
      lightnessPercentage,
    })),
);

// On a tie, keep the first slot, so the main lightness comes first
export const findFurthestFreeSlot = (claimedSlots: ColorSlot[]) =>
  CANDIDATE_SLOTS.map(slot => ({
    slot,
    distance: minDistanceToClaimed(slot, claimedSlots),
  })).reduce((best, candidate) => (candidate.distance > best.distance ? candidate : best)).slot;
