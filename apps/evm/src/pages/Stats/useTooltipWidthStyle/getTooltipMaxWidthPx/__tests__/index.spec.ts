import { getTooltipMaxWidthPx } from '..';

describe('getTooltipMaxWidthPx', () => {
  it('gives the width from the left of the tooltip to the screen margin', () => {
    expect(
      getTooltipMaxWidthPx({
        chartLeftPx: 37,
        tooltipLeftPx: 72,
        plotWidthPx: 68,
        screenWidthPx: 320,
      }),
    ).toBe(195);
  });

  it('gives at least the plot width', () => {
    expect(
      getTooltipMaxWidthPx({
        chartLeftPx: 300,
        tooltipLeftPx: 40,
        plotWidthPx: 200,
        screenWidthPx: 320,
      }),
    ).toBe(200);
  });
});
