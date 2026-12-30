import { buildCurveData } from '..';
import { makePoints } from '../../__testUtils__/fakeStress';

describe('buildCurveData', () => {
  it('returns 81 points with the bad debt of each covered resource', () => {
    const curveData = buildCurveData([
      { id: '0x1', resourceName: 'A', points: makePoints(1) },
      { id: '0x2', resourceName: 'B', points: null },
    ]);

    expect(curveData).toHaveLength(81);
    expect(curveData[30]).toEqual({ drawdownPercentage: 30, '0x1': 300 });
  });
});
