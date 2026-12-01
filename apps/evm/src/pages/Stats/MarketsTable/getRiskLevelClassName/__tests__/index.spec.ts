import { getRiskLevelClassName } from '..';

const thresholds = { warningFraction: 0.7, dangerFraction: 0.85 };

describe('getRiskLevelClassName', () => {
  it('returns no class below the warning level', () => {
    expect(getRiskLevelClassName({ fraction: 0.69, ...thresholds })).toBeUndefined();
    expect(getRiskLevelClassName({ fraction: null, ...thresholds })).toBeUndefined();
  });

  it('returns the warning class from the warning level', () => {
    expect(getRiskLevelClassName({ fraction: 0.7, ...thresholds })).toBe('text-warning');
  });

  it('returns the danger class from the danger level', () => {
    expect(getRiskLevelClassName({ fraction: 0.85, ...thresholds })).toBe('text-danger');
  });
});
