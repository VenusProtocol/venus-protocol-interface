// Charts draw 4 equal steps between 0 and the top of the axis
const AXIS_STEP_COUNT = 4;
export const AXIS_HEADROOM_FACTOR = 1.05;

// Recharts keeps a step that is a multiple of half a power of 10, so the steps stay even
export const getAxisStep = (range: number) => {
  const rawStep = (range * AXIS_HEADROOM_FACTOR) / AXIS_STEP_COUNT;
  const stepUnit = Math.max(10 ** Math.floor(Math.log10(rawStep)) / 2, 1);
  return Math.ceil(rawStep / stepUnit) * stepUnit;
};

export const roundUpToScale = (value: number) =>
  value <= 0 ? 0 : getAxisStep(value) * AXIS_STEP_COUNT;
