import { HUE_DEGREES_IN_CIRCLE } from '../constants';
import { parseHexColor } from '../parseHexColor';

export const getHueFromHexColor = (hex: string) => {
  const parsed = parseHexColor(hex);
  if (!parsed) {
    return null;
  }

  const red = parsed.red / 255;
  const green = parsed.green / 255;
  const blue = parsed.blue / 255;

  const maxChannel = Math.max(red, green, blue);
  const minChannel = Math.min(red, green, blue);
  const chroma = maxChannel - minChannel;
  if (chroma === 0) {
    return 0;
  }

  let huePosition: number;
  if (maxChannel === red) {
    huePosition = ((green - blue) / chroma) % 6;
  } else if (maxChannel === green) {
    huePosition = (blue - red) / chroma + 2;
  } else {
    huePosition = (red - green) / chroma + 4;
  }

  const hueDegrees = huePosition * 60;
  if (hueDegrees < 0) {
    return hueDegrees + HUE_DEGREES_IN_CIRCLE;
  }
  return hueDegrees;
};
