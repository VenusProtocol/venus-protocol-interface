import { findFurthestFreeHue } from '../findFurthestFreeHue';
import { findHueNearPreferred } from '../findHueNearPreferred';

export const assignHues = (
  marketsBySizeDesc: string[],
  preferredHueByMarket: Record<string, number>,
) => {
  const hueByMarket: Record<string, number> = {};
  const claimedHues: number[] = [];

  for (const market of marketsBySizeDesc) {
    const preferred = preferredHueByMarket[market];
    if (preferred === undefined) {
      continue;
    }
    const chosen = findHueNearPreferred(preferred, claimedHues);
    hueByMarket[market] = chosen;
    claimedHues.push(chosen);
  }

  for (const market of marketsBySizeDesc) {
    if (hueByMarket[market] !== undefined) {
      continue;
    }
    const fallback = findFurthestFreeHue(claimedHues);
    hueByMarket[market] = fallback;
    claimedHues.push(fallback);
  }

  return hueByMarket;
};
