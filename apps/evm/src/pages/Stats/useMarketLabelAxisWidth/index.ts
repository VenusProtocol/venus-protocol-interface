import { useIsSmDown } from 'hooks/responsive';

// Fits a label with its pool name, for example "MRNAB (bStock mainstream)", on one line
const WIDE_AXIS_WIDTH_PX = 192;
// Leaves space for the bars on a phone; the pool name goes on a second line
const NARROW_AXIS_WIDTH_PX = 140;

export const useMarketLabelAxisWidth = () =>
  useIsSmDown() ? NARROW_AXIS_WIDTH_PX : WIDE_AXIS_WIDTH_PX;
