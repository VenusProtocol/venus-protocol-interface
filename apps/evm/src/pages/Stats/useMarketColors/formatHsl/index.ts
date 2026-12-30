import type { ColorSlot } from '../types';

const CHART_COLOR_SATURATION_PERCENT = 70;

export const formatHsl = ({ hue, lightnessPercentage }: ColorSlot) =>
  `hsl(${hue.toFixed(2)} ${CHART_COLOR_SATURATION_PERCENT}% ${lightnessPercentage}%)`;
