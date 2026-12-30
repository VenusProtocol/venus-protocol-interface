import { findSlotNearPreferred } from '..';
import {
  CHART_COLOR_LIGHTNESS_PERCENTAGES,
  HUE_DEGREES_IN_CIRCLE,
  MIN_HUE_SEPARATION_DEGREES,
} from '../../constants';

const claimAtAllLevels = (hues: number[]) =>
  CHART_COLOR_LIGHTNESS_PERCENTAGES.flatMap(lightnessPercentage =>
    hues.map(hue => ({ hue, lightnessPercentage })),
  );

describe('findSlotNearPreferred', () => {
  it('nudges the hue up before it nudges it down', () => {
    expect(findSlotNearPreferred(46, claimAtAllLevels([46]))).toEqual({
      hue: 46 + MIN_HUE_SEPARATION_DEGREES,
      lightnessPercentage: 55,
    });
  });

  it('returns undefined when no hue near the preferred one is free', () => {
    const everyFourDegrees = Array.from(
      { length: HUE_DEGREES_IN_CIRCLE / 4 },
      (_, index) => index * 4,
    );

    expect(findSlotNearPreferred(46, claimAtAllLevels(everyFourDegrees))).toBeUndefined();
  });
});
