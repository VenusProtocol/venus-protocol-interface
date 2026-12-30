import {
  CHART_COLOR_LIGHTNESS_PERCENTAGES,
  HUE_CANDIDATE_STEP_DEGREES,
  MIN_HUE_SEPARATION_DEGREES,
} from '../constants';
import { minDistanceToClaimed } from '../minDistanceToClaimed';
import type { ColorSlot } from '../types';
import { wrapHue } from '../wrapHue';

const MAX_HUE_NUDGE_DEGREES = 60;

const HUE_OFFSETS = Array.from(
  { length: MAX_HUE_NUDGE_DEGREES / HUE_CANDIDATE_STEP_DEGREES + 1 },
  (_, index) => index * HUE_CANDIDATE_STEP_DEGREES,
);

// Keep the hue near the icon colour: try all lightness levels before a larger nudge
export const findSlotNearPreferred = (preferredHue: number, claimedSlots: ColorSlot[]) =>
  HUE_OFFSETS.flatMap(offset =>
    CHART_COLOR_LIGHTNESS_PERCENTAGES.flatMap(lightnessPercentage =>
      (offset === 0 ? [0] : [offset, -offset]).map(signedOffset => ({
        hue: wrapHue(preferredHue + signedOffset),
        lightnessPercentage,
      })),
    ),
  ).find(candidate => minDistanceToClaimed(candidate, claimedSlots) >= MIN_HUE_SEPARATION_DEGREES);
