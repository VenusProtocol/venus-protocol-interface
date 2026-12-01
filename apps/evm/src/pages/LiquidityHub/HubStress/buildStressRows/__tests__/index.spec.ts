import { buildStressRows } from '..';
import {
  coreSource,
  coreYieldGroup,
  fakeStress,
  liquidityHub,
} from '../../__testUtils__/fakeStress';

describe('buildStressRows', () => {
  it('names each resource from the hub data and keeps its points', () => {
    const [covered, notCovered] = buildStressRows({
      resources: fakeStress.resources,
      liquidityHub,
    });

    expect(covered.id).toBe(`${coreYieldGroup.address}-${coreSource.address}`);
    expect(covered.resourceName).toBe(coreSource.name);
    expect(covered.yieldGroupNameTranslationKey).toBe(coreYieldGroup.nameTranslationKey);
    expect(covered.points).toHaveLength(81);

    expect(notCovered.resourceName).toBe('0x22...2222');
    expect(notCovered.points).toBeNull();
  });
});
