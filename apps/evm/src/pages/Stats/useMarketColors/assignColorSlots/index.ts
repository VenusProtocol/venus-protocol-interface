import { findFurthestFreeSlot } from '../findFurthestFreeSlot';
import { findSlotNearPreferred } from '../findSlotNearPreferred';
import type { ColorSlot } from '../types';

export const assignColorSlots = (
  marketsBySizeDesc: string[],
  preferredHueByMarket: Record<string, number>,
) => {
  const slotByMarket: Record<string, ColorSlot> = {};
  const claimedSlots: ColorSlot[] = [];

  const claim = (market: string, slot: ColorSlot) => {
    slotByMarket[market] = slot;
    claimedSlots.push(slot);
  };

  for (const market of marketsBySizeDesc) {
    const preferredHue = preferredHueByMarket[market];
    if (preferredHue !== undefined) {
      claim(
        market,
        findSlotNearPreferred(preferredHue, claimedSlots) ?? findFurthestFreeSlot(claimedSlots),
      );
    }
  }

  for (const market of marketsBySizeDesc) {
    if (!slotByMarket[market]) {
      claim(market, findFurthestFreeSlot(claimedSlots));
    }
  }

  return slotByMarket;
};
