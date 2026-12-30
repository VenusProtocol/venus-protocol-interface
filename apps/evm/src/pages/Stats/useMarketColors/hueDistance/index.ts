import { HUE_DEGREES_IN_CIRCLE } from '../constants';

export const hueDistance = (hueA: number, hueB: number) => {
  const diff = Math.abs(hueA - hueB) % HUE_DEGREES_IN_CIRCLE;
  return Math.min(diff, HUE_DEGREES_IN_CIRCLE - diff);
};
