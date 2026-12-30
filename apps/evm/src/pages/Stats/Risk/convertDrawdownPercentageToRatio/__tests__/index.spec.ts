import { convertDrawdownPercentageToRatio } from '..';

describe('convertDrawdownPercentageToRatio', () => {
  it.each([
    [0, 0],
    [7, 0.07],
    [29, 0.29],
    [30, 0.3],
    [57, 0.57],
    [80, 0.8],
  ])('converts %i%% to %f', (drawdownPercentage, expectedRatio) => {
    expect(convertDrawdownPercentageToRatio(drawdownPercentage)).toBe(expectedRatio);
  });
});
