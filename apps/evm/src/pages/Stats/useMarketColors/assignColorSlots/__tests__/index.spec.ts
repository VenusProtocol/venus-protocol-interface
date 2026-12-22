import { assignColorSlots } from '..';
import { MIN_HUE_SEPARATION_DEGREES } from '../../constants';
import { hueDistance } from '../../hueDistance';

const YELLOW_HUE = 46;

describe('assignColorSlots', () => {
  it('keeps the icon hue and changes the lightness when the hue is taken', () => {
    const slotByMarket = assignColorSlots(['bnb', 'busd', 'usd1'], {
      bnb: YELLOW_HUE,
      busd: YELLOW_HUE,
      usd1: YELLOW_HUE - 3,
    });

    expect(slotByMarket).toEqual({
      bnb: { hue: YELLOW_HUE, lightnessPercentage: 55 },
      busd: { hue: YELLOW_HUE, lightnessPercentage: 40 },
      usd1: { hue: YELLOW_HUE - 3, lightnessPercentage: 70 },
    });
  });

  it('gives each market a separate slot when many icons share one hue', () => {
    const markets = Array.from({ length: 40 }, (_, index) => `market${index}`);
    const slotByMarket = assignColorSlots(
      markets,
      Object.fromEntries(markets.map(market => [market, YELLOW_HUE])),
    );
    const slots = Object.values(slotByMarket);

    const hasCloseSlots = slots.some((slot, index) =>
      slots
        .slice(index + 1)
        .some(
          other =>
            other.lightnessPercentage === slot.lightnessPercentage &&
            hueDistance(other.hue, slot.hue) < MIN_HUE_SEPARATION_DEGREES,
        ),
    );
    expect(hasCloseSlots).toBe(false);
  });

  it('gives a market with no icon hue the furthest free slot', () => {
    expect(assignColorSlots(['bnb', 'unknown'], { bnb: 0 })).toEqual({
      bnb: { hue: 0, lightnessPercentage: 55 },
      unknown: { hue: 180, lightnessPercentage: 55 },
    });
  });
});
