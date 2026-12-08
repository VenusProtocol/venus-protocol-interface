import { HUE_DEGREES_IN_CIRCLE } from '../constants';

export const wrapHue = (hue: number) =>
  ((hue % HUE_DEGREES_IN_CIRCLE) + HUE_DEGREES_IN_CIRCLE) % HUE_DEGREES_IN_CIRCLE;
